import type { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { withId } from '../../shared/db/db-utils.js';

export interface CompanyDocument {
  name: string;
  portalEnabled: boolean;
  createdAt: Timestamp;
}

export type Company = CompanyDocument & { id: string };

export interface PortalAccountDocument {
  companyId: string;
  employeeNumber: string;
  active: boolean;
  passwordHash: string;
  createdAt: Timestamp;
}

export type PortalAccount = PortalAccountDocument & { id: string };

export const COMPANIES_COLLECTION = { collectionName: 'companies' } as const;
export const PORTAL_ACCOUNTS_COLLECTION = { collectionName: 'portalAccounts' } as const;

export const portalAccessRepository = {
  async findCompany(id: string): Promise<Company | undefined> {
    return withId<CompanyDocument>(await db.collection(COMPANIES_COLLECTION.collectionName).doc(id).get());
  },

  async findAccount(companyId: string, employeeNumber: string): Promise<PortalAccount | undefined> {
    const id = `${companyId}-${employeeNumber}`;
    return withId<PortalAccountDocument>(await db.collection(PORTAL_ACCOUNTS_COLLECTION.collectionName).doc(id).get());
  },
};
