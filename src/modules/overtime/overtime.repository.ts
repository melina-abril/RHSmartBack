import type { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { nowTimestamp, withId } from '../../shared/db/db-utils.js';
import { offsetOf } from '../../shared/http/page.js';
import { BusinessRuleError, ForbiddenError, NotFoundError } from '../../shared/errors/http-errors.js';
import type { OvertimeListQuery, OvertimeScope, OvertimeStatus, OvertimeType } from './overtime.schemas.js';

export interface OvertimeDocument {
  companyId: string;
  employeeId: string;
  date: Timestamp;
  startTime: string;
  endTime: string;
  durationHours: number;
  type: OvertimeType;
  status: OvertimeStatus;
  reason: string;
  requestedBy: string;
  rejectionReason: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
export type Overtime = OvertimeDocument & { id: string };
export type NewOvertime = Omit<OvertimeDocument, 'createdAt' | 'updatedAt'>;

export const OVERTIME_RECORDS_COLLECTION = { collectionName: 'overtimeRecords' } as const;
const collection = () => db.collection(OVERTIME_RECORDS_COLLECTION.collectionName);

const scoped = (scope: OvertimeScope) => collection()
  .where('companyId', '==', scope.companyId)
  .where('employeeId', '==', scope.employeeId);

export const overtimeRepository = {
  /** Verifica la vinculación del usuario y la habilitación antes de acceder a sus registros. */
  async verifyAccess(userId: string, scope: OvertimeScope): Promise<void> {
    const accounts = await db.collection('portalAccounts').where('userId', '==', userId).get();
    const linked = accounts.docs.some((account) => {
      const data = account.data();
      return data['active'] === true && data['companyId'] === scope.companyId && data['employeeId'] === scope.employeeId;
    });
    if (!linked) throw new ForbiddenError('No tienes acceso al legajo indicado.');

    const company = await db.collection('companies').doc(scope.companyId).get();
    const data = company.data();
    const enabledModules = data?.['enabledModules'];
    if (data?.['active'] !== true || !Array.isArray(enabledModules) || !enabledModules.includes('overtime')) {
      throw new ForbiddenError('El módulo de horas extras no está habilitado para tu empresa.');
    }
  },

  async findPage(query: OvertimeListQuery): Promise<{ items: Overtime[]; total: number }> {
    // Índice compuesto: companyId ASC, employeeId ASC, updatedAt DESC.
    const base = scoped(query);
    const [snapshot, count] = await Promise.all([
      base.orderBy('updatedAt', 'desc').offset(offsetOf(query)).limit(query.size).get(),
      base.count().get(),
    ]);
    return {
      items: snapshot.docs.map((doc) => ({ ...(doc.data() as OvertimeDocument), id: doc.id })),
      total: count.data().count,
    };
  },

  async findAllForTotals(scope: OvertimeScope): Promise<Overtime[]> {
    const snapshot = await scoped(scope).get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as OvertimeDocument), id: doc.id }));
  },

  async findById(id: string, scope: OvertimeScope): Promise<Overtime | undefined> {
    const record = withId<OvertimeDocument>(await collection().doc(id).get());
    return record?.companyId === scope.companyId && record.employeeId === scope.employeeId ? record : undefined;
  },

  async insert(id: string, record: NewOvertime): Promise<Overtime> {
    const now = nowTimestamp();
    const document: OvertimeDocument = { ...record, createdAt: now, updatedAt: now };
    await collection().doc(id).create(document);
    return { ...document, id };
  },

  /** Lectura y escritura atómicas: jamás modifica un registro ajeno o ya revisado. */
  async complete(id: string, scope: OvertimeScope, startTime: string, endTime: string, durationHours: number): Promise<Overtime> {
    const ref = collection().doc(id);
    return db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      const record = snapshot.data() as OvertimeDocument | undefined;
      if (!record || record.companyId !== scope.companyId || record.employeeId !== scope.employeeId) {
        throw new NotFoundError('El registro no está disponible.');
      }
      if (record.type !== 'PLANNED' || record.status !== 'PLANNED') {
        throw new BusinessRuleError('OVERTIME_NOT_PLANNED', 'Solo puedes completar horas previstas sin revisar.');
      }
      const updatedAt = nowTimestamp();
      const changes = { startTime, endTime, durationHours, type: 'WORKED' as const, status: 'PENDING' as const, updatedAt };
      transaction.update(ref, changes);
      return { ...record, ...changes, id: snapshot.id };
    });
  },
};
