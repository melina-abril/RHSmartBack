import type { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { countOf, withId } from '../../shared/db/db-utils.js';
import { offsetOf } from '../../shared/http/page.js';
import type { RequestListQuery, RequestStatus, RequestType } from './requests.schemas.js';

export interface RequestDocument {
  companyId: string;
  employeeId: string;
  requestNumber: string;
  type: RequestType;
  submittedAt: Timestamp;
  startDate: Timestamp;
  endDate: Timestamp;
  status: RequestStatus;
  reason: string;
  resolvedAt: Timestamp | null;
  resolutionResult: string | null;
  rejectionReason: string | null;
  createdAt: Timestamp;
}

export type EmployeeRequest = RequestDocument & { id: string };
export const REQUESTS_COLLECTION = { collectionName: 'requests' } as const;
const collection = () => db.collection(REQUESTS_COLLECTION.collectionName);

export interface RequestIdentity {
  companyId: string;
  employeeId: string;
}

const identifier = (value: unknown): string | null =>
  typeof value === 'string' && value.trim().length > 0 ? value : null;

/**
 * La identidad se obtiene del usuario autenticado, nunca de parámetros enviados por el cliente.
 * Estas consultas de acceso son necesarias para no exponer solicitudes de otro legajo.
 */
export const requestsRepository = {
  async findIdentity(userId: string): Promise<RequestIdentity | undefined> {
    const snapshot = await db.collection('users').doc(userId).get();
    const data = snapshot.data();
    const companyId = identifier(data?.['companyId']);
    const employeeId = identifier(data?.['employeeId']);
    return companyId && employeeId ? { companyId, employeeId } : undefined;
  },

  async hasPortalAccess(identity: RequestIdentity): Promise<boolean> {
    const [company, accounts] = await Promise.all([
      db.collection('companies').doc(identity.companyId).get(),
      db.collection('portalAccounts')
        .where('companyId', '==', identity.companyId)
        .where('employeeId', '==', identity.employeeId)
        .limit(1)
        .get(),
    ]);
    const companyData = company.data();
    const accountData = accounts.docs[0]?.data();
    return companyData?.['portalEnabled'] === true && accountData?.['active'] === true;
  },

  /** Índice compuesto: companyId, employeeId, submittedAt descendente. */
  async findPage(
    identity: RequestIdentity,
    query: RequestListQuery,
  ): Promise<{ items: EmployeeRequest[]; total: number }> {
    const base = collection()
      .where('companyId', '==', identity.companyId)
      .where('employeeId', '==', identity.employeeId)
      .orderBy('submittedAt', 'desc');
    const [snapshot, total] = await Promise.all([
      base.offset(offsetOf(query)).limit(query.size).get(),
      countOf(base),
    ]);
    return {
      items: snapshot.docs.map((doc) => ({ ...(doc.data() as RequestDocument), id: doc.id })),
      total,
    };
  },

  async findById(id: string, identity: RequestIdentity): Promise<EmployeeRequest | undefined> {
    const request = withId<RequestDocument>(await collection().doc(id).get());
    if (!request || request.companyId !== identity.companyId || request.employeeId !== identity.employeeId) {
      return undefined;
    }
    return request;
  },
};
