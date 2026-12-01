import type { Timestamp } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { db } from '../../config/database.js';
import { withId } from '../../shared/db/db-utils.js';

export interface PortalAccountDocument {
  userId: string;
  companyId: string;
  employeeId: string;
  active: boolean;
}
export type PortalAccount = PortalAccountDocument & { id: string };
export const PORTAL_ACCOUNTS_COLLECTION = { collectionName: 'portalAccounts' } as const;

export interface CompanyDocument {
  name?: string | null;
  active?: boolean;
  portalEnabled?: boolean;
  enabledModules?: string[];
}
export type Company = CompanyDocument & { id: string };
export const COMPANIES_COLLECTION = { collectionName: 'companies' } as const;

export interface EmployeeDocument {
  companyId: string;
  employeeNumber?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  position?: string | null;
  employmentStatus?: string | null;
  documentType?: string | null;
  documentNumber?: string | null;
  birthDate?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  area?: string | null;
  hireDate?: string | null;
  workMode?: string | null;
  clientName?: string | null;
  projectName?: string | null;
}
export type Employee = EmployeeDocument & { id: string };
export const EMPLOYEES_COLLECTION = { collectionName: 'employees' } as const;

export interface EmployeeContractDocument {
  employeeId: string;
  companyId: string;
  fileName: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  uploadedAt: Timestamp | string | null;
  storagePath: string | null;
  createdAt: Timestamp;
}
export type EmployeeContract = EmployeeContractDocument & { id: string };
export const EMPLOYEE_CONTRACTS_COLLECTION = { collectionName: 'employeeContracts' } as const;

export const employees2Repository = {
  async findAccountByUserId(userId: string): Promise<PortalAccount | undefined> {
    const snapshot = await db.collection(PORTAL_ACCOUNTS_COLLECTION.collectionName)
      .where('userId', '==', userId).limit(1).get();
    const document = snapshot.docs[0];
    return document ? { ...(document.data() as PortalAccountDocument), id: document.id } : undefined;
  },

  async findCompany(id: string): Promise<Company | undefined> {
    return withId<CompanyDocument>(await db.collection(COMPANIES_COLLECTION.collectionName).doc(id).get());
  },

  async findEmployee(id: string): Promise<Employee | undefined> {
    return withId<EmployeeDocument>(await db.collection(EMPLOYEES_COLLECTION.collectionName).doc(id).get());
  },

  async findContract(employeeId: string, companyId: string): Promise<EmployeeContract | undefined> {
    const snapshot = await db.collection(EMPLOYEE_CONTRACTS_COLLECTION.collectionName)
      .where('employeeId', '==', employeeId).limit(20).get();
    const document = snapshot.docs.find((doc) => {
      const data = doc.data() as EmployeeContractDocument;
      return data.companyId === companyId;
    });
    return document ? { ...(document.data() as EmployeeContractDocument), id: document.id } : undefined;
  },

  async downloadContract(storagePath: string): Promise<Buffer> {
    const [content] = await getStorage().bucket().file(storagePath).download();
    return content;
  },
};
