import { newId, toIsoDateTime } from '../../shared/db/db-utils.js';
import { BusinessRuleError, ConflictError, NotFoundError } from '../../shared/errors/http-errors.js';
import { toPageResponse, type PageResponse } from '../../shared/http/page.js';
import { dataImportRepository, type ImportJob, type ImportRecord, type ImportRecordDocument } from './data-import.repository.js';
import type { ExecuteRequest, ImportCategory, ImportFieldResponse, ImportJobListQuery, ImportJobResponse, ImportRecordListQuery, ImportRecordResponse, ImportTemplateResponse, PreviewRequest } from './data-import.schemas.js';

const fields: Record<ImportCategory, readonly ImportFieldResponse[]> = {
  EMPLOYEES: [{ name: 'employeeCode', required: true }, { name: 'name', required: true }, { name: 'hireDate', required: true }],
  REMUNERATIONS: [{ name: 'employeeCode', required: true }, { name: 'amount', required: true }, { name: 'effectiveDate', required: true }],
  CLIENTS: [{ name: 'clientCode', required: true }, { name: 'name', required: true }],
  PROJECTS: [{ name: 'projectCode', required: true }, { name: 'clientCode', required: true }, { name: 'name', required: true }],
  ASSIGNMENTS: [{ name: 'employeeCode', required: true }, { name: 'projectCode', required: true }, { name: 'role', required: true }, { name: 'startDate', required: true }],
};

const toJobResponse = (job: ImportJob): ImportJobResponse => ({
  id: job.id,
  category: job.category,
  source: job.source,
  fileName: job.fileName,
  operatorEmail: job.operatorEmail,
  scope: job.scope,
  status: job.status,
  columnMapping: job.columnMapping,
  totals: job.totals,
  processedAt: job.processedAt ? toIsoDateTime(job.processedAt) : null,
  createdAt: toIsoDateTime(job.createdAt),
});

const toRecordResponse = (record: ImportRecord): ImportRecordResponse => ({
  id: record.id,
  importJobId: record.importJobId,
  rowNumber: record.rowNumber,
  sourceKey: record.sourceKey,
  decision: record.decision,
  result: record.result,
  issues: record.issues,
  differences: record.differences,
});

const jobNotFound = (id: string): NotFoundError => new NotFoundError(`No existe la importación ${id}.`);

export const dataImportService = {
  getTemplate(category: ImportCategory): ImportTemplateResponse {
    return { category, fields: [...fields[category]], columns: fields[category].map((field) => field.name) };
  },

  async preview(request: PreviewRequest, operator: { id: string; email: string }): Promise<ImportJobResponse> {
    const allowed = new Set(fields[request.category].map((field) => field.name));
    const targets = Object.values(request.columnMapping);
    if (targets.some((target) => !allowed.has(target)) || new Set(targets).size !== targets.length) {
      throw new BusinessRuleError('INVALID_COLUMN_MAPPING', 'Relaciona cada columna con un campo distinto de la plantilla.');
    }
    const id = newId();
    const seen = new Set<string>();
    const rows: Omit<ImportRecordDocument, 'createdAt'>[] = request.rows.map((row, index) => {
      const values: Record<string, string> = {};
      for (const [source, target] of Object.entries(request.columnMapping)) {
        const value = row[source];
        values[target] = value === null || value === undefined ? '' : String(value).trim();
      }
      const issues: ImportRecordDocument['issues'] = [];
      for (const field of fields[request.category]) {
        if (field.required && !values[field.name]) issues.push({ field: field.name, code: 'REQUIRED', message: `Falta el campo ${field.name}.` });
      }
      for (const fieldName of ['hireDate', 'effectiveDate', 'startDate']) {
        const value = values[fieldName];
        if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
          issues.push({ field: fieldName, code: 'INVALID_DATE', message: 'Usa una fecha con formato AAAA-MM-DD.' });
        }
      }
      if (request.category === 'REMUNERATIONS' && values.amount && (!Number.isFinite(Number(values.amount)) || Number(values.amount) < 0)) {
        issues.push({ field: 'amount', code: 'INVALID_AMOUNT', message: 'Ingresa un importe no negativo.' });
      }
      const keyField = request.category === 'CLIENTS' ? 'clientCode' : request.category === 'PROJECTS' ? 'projectCode' : 'employeeCode';
      const sourceKey = values[keyField] ?? '';
      if (sourceKey && seen.has(sourceKey)) issues.push({ field: keyField, code: 'DUPLICATE_IN_FILE', message: 'Este identificador se repite en el archivo.' });
      if (sourceKey) seen.add(sourceKey);
      // Sin los servicios de escritura de las colecciones de destino no se pueden comprobar registros existentes
      // ni diferencias de forma fiable. Se marca la fila para impedir una importación que sobrescriba datos.
      if (issues.length === 0) issues.push({ field: keyField, code: 'DESTINATION_CHECK_REQUIRED', message: 'Se debe verificar el registro y sus relaciones en el destino antes de importarlo.' });
      return {
        importJobId: id,
        rowNumber: index + 2,
        sourceKey,
        decision: null,
        result: 'PENDING',
        issues,
        differences: null,
      };
    });
    const job = await dataImportRepository.createPreview(id, {
      category: request.category,
      source: request.source,
      fileName: request.fileName,
      operatorEmail: operator.email,
      operatorId: operator.id,
      scope: request.scope,
      status: 'PREVIEW',
      columnMapping: request.columnMapping,
      totals: { imported: 0, updated: 0, skipped: 0, needsCorrection: 0 },
      processedAt: null,
    }, rows);
    return toJobResponse(job);
  },

  async listJobs(query: ImportJobListQuery): Promise<PageResponse<ImportJobResponse>> {
    const { items, total } = await dataImportRepository.findJobs(query);
    return toPageResponse(items.map(toJobResponse), total, query);
  },

  async getJob(id: string): Promise<ImportJobResponse> {
    const job = await dataImportRepository.findJob(id);
    if (!job) throw jobNotFound(id);
    return toJobResponse(job);
  },

  async listRecords(id: string, query: ImportRecordListQuery): Promise<PageResponse<ImportRecordResponse>> {
    if (!(await dataImportRepository.findJob(id))) throw jobNotFound(id);
    const { items, total } = await dataImportRepository.findRecords(id, query);
    return toPageResponse(items.map(toRecordResponse), total, query);
  },

  async execute(id: string, request: ExecuteRequest, operatorId: string): Promise<ImportJobResponse> {
    const job = await dataImportRepository.findJob(id);
    if (!job) throw jobNotFound(id);
    if (job.status !== 'PREVIEW') throw new ConflictError('Esta importación ya fue procesada.');
    if (job.operatorId !== operatorId) throw new BusinessRuleError('IMPORT_OWNER_REQUIRED', 'Solo quien preparó la importación puede confirmarla.');
    const records = await dataImportRepository.findAllRecords(id);
    const byId = new Map(records.map((record) => [record.id, record]));
    const decisions = new Map(request.decisions.map((item) => [item.recordId, item.decision]));
    if (decisions.size !== request.decisions.length || [...decisions.keys()].some((recordId) => !byId.has(recordId))) {
      throw new BusinessRuleError('INVALID_IMPORT_DECISIONS', 'Selecciona filas de esta importación sin repetirlas.');
    }
    if ([...decisions.values()].some((decision) => decision !== 'SKIP')) {
      throw new BusinessRuleError('DESTINATION_NOT_VERIFIED', 'No se pueden incorporar ni actualizar filas sin verificar previamente permisos, duplicados y relaciones en el destino.');
    }
    const totals = {
      imported: 0,
      updated: 0,
      skipped: decisions.size,
      needsCorrection: records.length - decisions.size,
    };
    const updated = await dataImportRepository.confirmSkipped(id, request.decisions, totals);
    if (!updated) throw new ConflictError('La importación cambió mientras la confirmabas. Vuelve a consultarla.');
    return toJobResponse(updated);
  },
};
