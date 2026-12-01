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

export const BENEFIT_POLICIES_COLLECTION = { collectionName: 'benefitPolicies' } as const;
export const BENEFIT_ASSIGNMENTS_COLLECTION = { collectionName: 'benefitAssignments' } as const;
export const BENEFIT_MOVEMENTS_COLLECTION = { collectionName: 'benefitMovements' } as const;

interface PortalAccountDocument {
  userId: string;
  employeeId: string;
  companyId: string;
  active: boolean;
}

interface CompanyDocument {
  portalEnabled: boolean;
}

export interface BenefitIdentity {
  employeeId: string;
  companyId: string;
}

export const benefitsRepository = {
  /** Vincula el usuario autenticado con su legajo; el cliente nunca proporciona estos identificadores. */
  async findIdentity(userId: string): Promise<BenefitIdentity | undefined> {
    const accounts = await db.collection('portalAccounts').where('userId', '==', userId).limit(1).get();
    const accountSnapshot = accounts.docs[0];
    if (!accountSnapshot) return undefined;
    const account = accountSnapshot.data() as PortalAccountDocument;
    if (!account.active || !account.employeeId || !account.companyId) return undefined;

    const companySnapshot = await db.collection('companies').doc(account.companyId).get();
    if (!companySnapshot.exists || !(companySnapshot.data() as CompanyDocument | undefined)?.portalEnabled) return undefined;
    return { employeeId: account.employeeId, companyId: account.companyId };
  },

  async findAssignments(employeeId: string): Promise<BenefitAssignment[]> {
    const snapshot = await db.collection(BENEFIT_ASSIGNMENTS_COLLECTION.collectionName)
      .where('employeeId', '==', employeeId).get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as BenefitAssignmentDocument), id: doc.id }));
  },

  async findPolicy(id: string): Promise<BenefitPolicy | undefined> {
    return withId<BenefitPolicyDocument>(await db.collection(BENEFIT_POLICIES_COLLECTION.collectionName).doc(id).get());
  },

  async findMovements(assignmentId: string): Promise<BenefitMovement[]> {
    const snapshot = await db.collection(BENEFIT_MOVEMENTS_COLLECTION.collectionName)
      .where('assignmentId', '==', assignmentId).get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as BenefitMovementDocument), id: doc.id }));
  },
};
