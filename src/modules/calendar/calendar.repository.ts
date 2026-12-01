import { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';

/** Campos declarados por el script de carga de holidays. */
export interface HolidayDocument {
  companyCode: string;
  name: string;
  date: Timestamp;
  createdAt: Timestamp;
}

export type Holiday = HolidayDocument & { id: string };
export const HOLIDAYS_COLLECTION = { collectionName: 'holidays' } as const;

/** Lecturas de identidad y solicitudes existentes; este módulo no escribe en ninguna colección. */
export interface PortalAccountDocument {
  userId: string;
  employeeId: string;
  companyCode: string;
  active: boolean;
}

export interface EmployeeDocument {
  companyCode: string;
  name?: string;
  firstName?: string;
  lastName?: string;
}

export interface CompanyDocument {
  code: string;
  portalEnabled: boolean;
  enabledModules?: string[];
}

export interface AbsenceRequestDocument {
  employeeId: string;
  companyCode: string;
  type: string;
  status: string;
  name?: string;
  startDate: string | Timestamp;
  endDate: string | Timestamp;
  days?: number | null;
  number?: string | null;
  code?: string | null;
}

export type AbsenceRequest = AbsenceRequestDocument & { id: string };

export const calendarRepository = {
  async findAccount(userId: string): Promise<PortalAccountDocument | undefined> {
    const snapshot = await db.collection('portalAccounts').where('userId', '==', userId).limit(2).get();
    if (snapshot.size !== 1) return undefined;
    return snapshot.docs[0]?.data() as PortalAccountDocument | undefined;
  },

  async findEmployee(id: string): Promise<EmployeeDocument | undefined> {
    const snapshot = await db.collection('employees').doc(id).get();
    return snapshot.exists ? (snapshot.data() as EmployeeDocument) : undefined;
  },

  async findCompany(code: string): Promise<CompanyDocument | undefined> {
    const snapshot = await db.collection('companies').where('code', '==', code).limit(2).get();
    if (snapshot.size !== 1) return undefined;
    return snapshot.docs[0]?.data() as CompanyDocument | undefined;
  },

  async findHolidays(companyCode: string): Promise<Holiday[]> {
    const snapshot = await db.collection(HOLIDAYS_COLLECTION.collectionName).where('companyCode', '==', companyCode).get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as HolidayDocument), id: doc.id }));
  },

  async findRequests(employeeId: string): Promise<AbsenceRequest[]> {
    // El filtro adicional por estado se aplica en el service: así no se necesita un índice compuesto.
    const snapshot = await db.collection('requests').where('employeeId', '==', employeeId).get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as AbsenceRequestDocument), id: doc.id }));
  },
};
