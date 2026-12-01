import type { Query, Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { countOf, withId } from '../../shared/db/db-utils.js';
import { offsetOf } from '../../shared/http/page.js';
import type { RequestListQuery, RequestStatus } from './requests.schemas.js';

export interface RequestDocument {
  companyId: string;
  employeeId: string;
  requestNumber: string;
  type: string;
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

interface PortalAccountDocument {
  userId: string;
  companyId: string;
  employeeId: string;
  enabled: boolean;
}

interface CompanyDocument {
  portalEnabled: boolean;
}

export interface RequestScope {
  companyId: string;
  employeeId: string;
}

const collection = () => db.collection(REQUESTS_COLLECTION.collectionName);

export const requestsRepository = {
  /** Consulta de identidad de solo lectura: nunca permite que el cliente elija empresa o legajo. */
  async findScopeForUser(userId: string): Promise<RequestScope | undefined> {
    const accounts = await db.collection('portalAccounts').where('userId', '==', userId).limit(2).get();
    if (accounts.size !== 1) return undefined;
    const account = accounts.docs[0]?.data() as PortalAccountDocument | undefined;
    if (!account || account.userId !== userId || account.enabled !== true || !account.companyId || !account.employeeId) {
      return undefined;
    }
    const companySnapshot = await db.collection('companies').doc(account.companyId).get();
    const company = companySnapshot.data() as CompanyDocument | undefined;
    if (company?.portalEnabled !== true) return undefined;
    return { companyId: account.companyId, employeeId: account.employeeId };
  },

  async findPage(scope: RequestScope, query: RequestListQuery): Promise<{ items: EmployeeRequest[]; total: number }> {
    // Índice compuesto: companyId ASC, employeeId ASC, status ASC (si se filtra), submittedAt DESC.
    let base: Query = collection()
      .where('companyId', '==', scope.companyId)
      .where('employeeId', '==', scope.employeeId);
    if (query.section === 'PENDING') base = base.where('status', '==', 'PENDING');
    if (query.section === 'HISTORY') base = base.where('status', 'in', ['APPROVED', 'REJECTED']);
    base = base.orderBy('submittedAt', 'desc');
    const [snapshot, total] = await Promise.all([
      base.offset(offsetOf(query)).limit(query.size).get(),
      countOf(base),
    ]);
    return {
      items: snapshot.docs.map((doc) => ({ ...(doc.data() as RequestDocument), id: doc.id })),
      total,
    };
  },

  async findById(id: string, scope: RequestScope): Promise<EmployeeRequest | undefined> {
    const request = withId<RequestDocument>(await collection().doc(id).get());
    if (!request || request.companyId !== scope.companyId || request.employeeId !== scope.employeeId) {
      return undefined;
    }
    return request;
  },
};
