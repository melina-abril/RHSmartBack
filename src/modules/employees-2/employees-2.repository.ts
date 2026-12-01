import type { Timestamp } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { db } from '../../config/database.js';
import { withId } from '../../shared/db/db-utils.js';

/** Campos del legajo que utiliza esta consulta; los datos descriptivos pueden faltar. */
export interface EmployeeDocument {
  companyId: string;
  userId?: string | null;
  employeeNumber?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  documentType?: string | null;
  documentNumber?: string | null;
  birthDate?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  companyName?: string | null;
  position?: string | null;
  department?: string | null;
  hireDate?: string | null;
  employmentStatus?: string | null;
  workMode?: string | null;
  clientName?: string | null;
  projectName?: string | null;
}
export type Employee = EmployeeDocument & { id: string };

export interface EmployeeContractDocument {
  employeeId: string;
  companyId: string;
  fileName: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  uploadedAt: Timestamp | null;
  storagePath: string | null;
  createdAt: Timestamp;
}
export type EmployeeContract = EmployeeContractDocument & { id: string };

export const EMPLOYEES_COLLECTION = { collectionName: 'employees' } as const;
export const EMPLOYEE_CONTRACTS_COLLECTION = { collectionName: 'employeeContracts' } as const;

const employees = () => db.collection(EMPLOYEES_COLLECTION.collectionName);
const contracts = () => db.collection(EMPLOYEE_CONTRACTS_COLLECTION.collectionName);

export const employees2Repository = {
  async findEmployeeByUserId(userId: string): Promise<Employee | undefined> {
    const snapshot = await employees().where('userId', '==', userId).limit(1).get();
    const document = snapshot.docs[0];
    return document ? { ...(document.data() as EmployeeDocument), id: document.id } : undefined;
  },

  async findEmployeeById(id: string): Promise<Employee | undefined> {
    return withId<EmployeeDocument>(await employees().doc(id).get());
  },

  async findContract(employeeId: string, companyId: string): Promise<EmployeeContract | undefined> {
    // employeeId + companyId requiere un índice compuesto en Firestore.
    const snapshot = await contracts()
      .where('employeeId', '==', employeeId)
      .where('companyId', '==', companyId)
      .limit(1)
      .get();
    const document = snapshot.docs[0];
    return document ? { ...(document.data() as EmployeeContractDocument), id: document.id } : undefined;
  },

  async readContractFile(storagePath: string): Promise<Buffer> {
    const [contents] = await getStorage().bucket().file(storagePath).download();
    return contents;
  },
};
