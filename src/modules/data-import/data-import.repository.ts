import type { Query, Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { countOf, nowTimestamp, withId } from '../../shared/db/db-utils.js';
import { offsetOf } from '../../shared/http/page.js';
import type { ExecuteRequest, ImportCategory, ImportDecision, ImportDifference, ImportIssue, ImportJobListQuery, ImportRecordListQuery, ImportResult, ImportStatus, ImportTotals } from './data-import.schemas.js';

export interface ImportJobDocument {
  category: ImportCategory;
  source: 'TEMPLATE' | 'OWN_FILE';
  fileName: string;
  operatorEmail: string;
  operatorId: string | null;
  scope: 'COMPANY';
  status: ImportStatus;
  columnMapping: Record<string, string>;
  totals: ImportTotals;
  processedAt: Timestamp | null;
  createdAt: Timestamp;
}
export type ImportJob = ImportJobDocument & { id: string };

export interface ImportRecordDocument {
  importJobId: string;
  rowNumber: number;
  sourceKey: string;
  decision: ImportDecision | null;
  result: ImportResult;
  issues: ImportIssue[];
  differences: Record<string, ImportDifference> | null;
  createdAt: Timestamp;
}
export type ImportRecord = ImportRecordDocument & { id: string };

export const IMPORT_JOBS_COLLECTION = { collectionName: 'importJobs' } as const;
export const IMPORT_RECORDS_COLLECTION = { collectionName: 'importRecords' } as const;
const jobs = () => db.collection(IMPORT_JOBS_COLLECTION.collectionName);
const records = () => db.collection(IMPORT_RECORDS_COLLECTION.collectionName);

const jobQuery = (query: ImportJobListQuery): Query => {
  let result: Query = jobs();
  if (query.category) result = result.where('category', '==', query.category);
  if (query.status) result = result.where('status', '==', query.status);
  // Índices compuestos: category + createdAt, status + createdAt y category + status + createdAt.
  return result.orderBy('createdAt', 'desc');
};

export const dataImportRepository = {
  async findJobs(query: ImportJobListQuery): Promise<{ items: ImportJob[]; total: number }> {
    const base = jobQuery(query);
    const [snapshot, total] = await Promise.all([base.offset(offsetOf(query)).limit(query.size).get(), countOf(base)]);
    return { items: snapshot.docs.map((doc) => ({ ...(doc.data() as ImportJobDocument), id: doc.id })), total };
  },

  async findJob(id: string): Promise<ImportJob | undefined> {
    return withId<ImportJobDocument>(await jobs().doc(id).get());
  },

  async findRecords(jobId: string, query: ImportRecordListQuery): Promise<{ items: ImportRecord[]; total: number }> {
    // Índice compuesto: importJobId + rowNumber.
    const base = records().where('importJobId', '==', jobId).orderBy('rowNumber');
    const [snapshot, total] = await Promise.all([base.offset(offsetOf(query)).limit(query.size).get(), countOf(base)]);
    return { items: snapshot.docs.map((doc) => ({ ...(doc.data() as ImportRecordDocument), id: doc.id })), total };
  },

  async findAllRecords(jobId: string): Promise<ImportRecord[]> {
    const snapshot = await records().where('importJobId', '==', jobId).get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as ImportRecordDocument), id: doc.id }));
  },

  async createPreview(id: string, job: Omit<ImportJobDocument, 'createdAt'>, rows: Omit<ImportRecordDocument, 'createdAt'>[]): Promise<ImportJob> {
    const createdAt = nowTimestamp();
    const document: ImportJobDocument = { ...job, createdAt };
    const batch = db.batch();
    batch.create(jobs().doc(id), document);
    for (const [index, row] of rows.entries()) {
      const recordId = `${id}-R${String(index + 2).padStart(3, '0')}`;
      batch.create(records().doc(recordId), { ...row, createdAt });
    }
    await batch.commit();
    return { ...document, id };
  },

  async confirmSkipped(jobId: string, decisions: ExecuteRequest['decisions'], totals: ImportTotals): Promise<ImportJob | undefined> {
    const jobRef = jobs().doc(jobId);
    const updated = await db.runTransaction(async (trx) => {
      const jobSnapshot = await trx.get(jobRef);
      if (!jobSnapshot.exists) return false;
      if ((jobSnapshot.data() as ImportJobDocument).status !== 'PREVIEW') return false;
      const refs = decisions.map(({ recordId }) => records().doc(recordId));
      const snapshots = await Promise.all(refs.map((ref) => trx.get(ref)));
      for (const snapshot of snapshots) {
        if (!snapshot.exists || (snapshot.data() as ImportRecordDocument).importJobId !== jobId) return false;
      }
      for (const ref of refs) trx.update(ref, { decision: 'SKIP', result: 'SKIPPED' });
      trx.update(jobRef, { status: totals.needsCorrection > 0 ? 'PARTIAL' : 'COMPLETED', totals, processedAt: nowTimestamp() });
      return true;
    });
    return updated ? this.findJob(jobId) : undefined;
  },
};
