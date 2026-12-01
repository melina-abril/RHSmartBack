/**
 * Módulo: importación masiva de datos.
 * Los registros documentan el resultado de cada fila, sin recrear las colecciones importadas.
 */
const { FieldValue, Timestamp } = require("firebase-admin/firestore");

const at = (value) => Timestamp.fromDate(new Date(value));

const importJobs = [
  {
    id: "IMP-0001",
    category: "EMPLOYEES",
    source: "TEMPLATE",
    fileName: "colaboradores-ejemplo.xlsx",
    operatorEmail: "admin@example.com",
    scope: "COMPANY",
    status: "PARTIAL",
    columnMapping: { Legajo: "employeeCode", Nombre: "name", "Fecha de alta": "hireDate" },
    totals: { imported: 2, updated: 0, skipped: 0, needsCorrection: 1 },
    processedAt: "2026-11-18T14:30:00Z"
  },
  {
    id: "IMP-0002",
    category: "CLIENTS",
    source: "OWN_FILE",
    fileName: "clientes-ejemplo.xlsx",
    operatorEmail: "admin@example.com",
    scope: "COMPANY",
    status: "COMPLETED",
    columnMapping: { Codigo: "clientCode", RazonSocial: "name" },
    totals: { imported: 0, updated: 1, skipped: 1, needsCorrection: 0 },
    processedAt: "2026-11-19T10:15:00Z"
  },
  {
    id: "IMP-0003",
    category: "REMUNERATIONS",
    source: "TEMPLATE",
    fileName: "remuneraciones-ejemplo.xlsx",
    operatorEmail: "hr@example.com",
    scope: "COMPANY",
    status: "PREVIEW",
    columnMapping: { Legajo: "employeeCode", Importe: "amount" },
    totals: { imported: 0, updated: 0, skipped: 0, needsCorrection: 0 },
    processedAt: null
  }
];

const importRecords = [
  { id: "IMP-0001-R002", importJobId: "IMP-0001", rowNumber: 2, sourceKey: "E-DEMO-01", decision: "IMPORT", result: "IMPORTED", issues: [], differences: null },
  { id: "IMP-0001-R003", importJobId: "IMP-0001", rowNumber: 3, sourceKey: "E-DEMO-02", decision: "IMPORT", result: "IMPORTED", issues: [], differences: null },
  { id: "IMP-0001-R004", importJobId: "IMP-0001", rowNumber: 4, sourceKey: "E-DEMO-03", decision: "IMPORT", result: "NEEDS_CORRECTION", issues: [{ field: "hireDate", code: "REQUIRED", message: "Falta la fecha de ingreso" }], differences: null },
  { id: "IMP-0002-R002", importJobId: "IMP-0002", rowNumber: 2, sourceKey: "CL-DEMO-01", decision: "UPDATE", result: "UPDATED", issues: [], differences: { name: { previous: "Cliente Demo", incoming: "Cliente Demo Norte" } } },
  { id: "IMP-0002-R003", importJobId: "IMP-0002", rowNumber: 3, sourceKey: "CL-DEMO-02", decision: "SKIP", result: "SKIPPED", issues: [], differences: null },
  { id: "IMP-0003-R002", importJobId: "IMP-0003", rowNumber: 2, sourceKey: "E-DEMO-01", decision: null, result: "PENDING", issues: [], differences: null }
];

exports.seed = async (db) => {
  const batch = db.batch();
  for (const { id, processedAt, ...data } of importJobs) {
    batch.set(db.collection("importJobs").doc(id), {
      ...data,
      processedAt: processedAt === null ? null : at(processedAt),
      createdAt: FieldValue.serverTimestamp()
    });
  }
  for (const { id, ...data } of importRecords) {
    batch.set(db.collection("importRecords").doc(id), {
      ...data,
      createdAt: FieldValue.serverTimestamp()
    });
  }
  await batch.commit();
};
