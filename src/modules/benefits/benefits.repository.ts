import type { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { withId } from '../../shared/db/db-utils.js';
import type { BenefitUnit } from './benefits.schemas.js';

export interface BenefitPolicyDocument {
  companyId: string;
  name: string;
  unit: BenefitUnit;
  defaultAmount: number;
  validFrom: Timestamp;
  expiresAt: Timestamp | null;
  active: boolean;
  createdAt: Timestamp;
}
export type BenefitPolicy = BenefitPolicyDocument & { id: string };

export interface BenefitAssignmentDocument {
  policyId: string;
  employeeId: string;
  assignedAmount: number;
  expiresAt: Timestamp | null;
  createdAt: Timestamp;
}
export type BenefitAssignment = BenefitAssignmentDocument & { id: string };

export interface BenefitMovementDocument {
  assignmentId: string;
  type: string;
  amount: number;
  approvedAt: Timestamp;
  createdAt: Timestamp;
}
export type BenefitMovement = BenefitMovementDocument & { id: string };

interface PortalAccountDocument {
  userId: string;
  employeeId: string;
  companyId: string;
  active: boolean;
}
export type PortalAccount = PortalAccountDocument & { id: string };

interface CompanyDocument {
  portalEnabled: boolean;
}
export type Company = CompanyDocument & { id: string };

interface EmployeeDocument {
  companyId: string;
}
export type Employee = EmployeeDocument & { id: string };

export const BENEFIT_POLICIES_COLLECTION = { collectionName: 'benefitPolicies' } as const;
export const BENEFIT_ASSIGNMENTS_COLLECTION = { collectionName: 'benefitAssignments' } as const;
export const BENEFIT_MOVEMENTS_COLLECTION = { collectionName: 'benefitMovements' } as const;

const policies = () => db.collection(BENEFIT_POLICIES_COLLECTION.collectionName);
const assignments = () => db.collection(BENEFIT_ASSIGNMENTS_COLLECTION.collectionName);
const movements = () => db.collection(BENEFIT_MOVEMENTS_COLLECTION.collectionName);

export const benefitsRepository = {
  /** La vinculación del usuario se consulta exclusivamente con el id de la sesión. */
  async findPortalAccount(userId: string): Promise<PortalAccount | undefined> {
    const snapshot = await db.collection('portalAccounts').where('userId', '==', userId).limit(1).get();
    const document = snapshot.docs[0];
    return document ? withId<PortalAccountDocument>(document) : undefined;
  },

  async findCompany(id: string): Promise<Company | undefined> {
    return withId<CompanyDocument>(await db.collection('companies').doc(id).get());
  },

  async findEmployee(id: string): Promise<Employee | undefined> {
    return withId<EmployeeDocument>(await db.collection('employees').doc(id).get());
  },

  async findAssignments(employeeId: string): Promise<BenefitAssignment[]> {
    const snapshot = await assignments().where('employeeId', '==', employeeId).get();
    return snapshot.docs.map((document) => ({ ...(document.data() as BenefitAssignmentDocument), id: document.id }));
  },

  async findPolicies(ids: readonly string[]): Promise<BenefitPolicy[]> {
    const documents = await Promise.all(ids.map((id) => policies().doc(id).get()));
    return documents.flatMap((document) => {
      const policy = withId<BenefitPolicyDocument>(document);
      return policy ? [policy] : [];
    });
  },

  async findMovements(assignmentIds: readonly string[]): Promise<BenefitMovement[]> {
    const snapshots = await Promise.all(
      assignmentIds.map((id) => movements().where('assignmentId', '==', id).get()),
    );
    return snapshots.flatMap((snapshot) =>
      snapshot.docs.map((document) => ({ ...(document.data() as BenefitMovementDocument), id: document.id })),
    );
  },
};
