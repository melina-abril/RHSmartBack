import type { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { withId } from '../../shared/db/db-utils.js';
import type { PortalBalanceCategory } from './portal-home.schemas.js';

export interface BenefitPolicyDocument {
  companyCode: string;
  category: PortalBalanceCategory;
  year: number;
  assignedDays: number;
  createdAt: Timestamp;
}
export type BenefitPolicy = BenefitPolicyDocument & { id: string };
export const BENEFIT_POLICIES_COLLECTION = { collectionName: 'benefitPolicies' } as const;

export interface BalanceMovementDocument {
  companyCode: string;
  employeeNumber: string;
  category: PortalBalanceCategory;
  year: number;
  kind: string;
  days: number;
  expiresAt: Timestamp | null;
  recordedAt: Timestamp;
  createdAt: Timestamp;
}
export type BalanceMovement = BalanceMovementDocument & { id: string };
export const BALANCE_MOVEMENTS_COLLECTION = { collectionName: 'balanceMovements' } as const;

export interface PortalRequestDocument {
  companyCode: string;
  employeeNumber: string;
  category: string;
  startDate: Timestamp;
  endDate: Timestamp;
  submittedAt: Timestamp;
  status: string;
  createdAt: Timestamp;
}
export type PortalRequest = PortalRequestDocument & { id: string };
export const PORTAL_REQUESTS_COLLECTION = { collectionName: 'portalRequests' } as const;

export interface CalendarEventDocument {
  companyCode: string;
  employeeNumber: string | null;
  date: Timestamp;
  name: string;
  type: string;
  createdAt: Timestamp;
}
export type CalendarEvent = CalendarEventDocument & { id: string };
export const CALENDAR_EVENTS_COLLECTION = { collectionName: 'calendarEvents' } as const;

export interface PortalAnnouncementDocument {
  companyCode: string;
  employeeNumber: string | null;
  title: string;
  summary: string;
  publishedAt: Timestamp;
  createdAt: Timestamp;
}
export type PortalAnnouncement = PortalAnnouncementDocument & { id: string };
export const PORTAL_ANNOUNCEMENTS_COLLECTION = { collectionName: 'portalAnnouncements' } as const;

/** Referencias de acceso: solo se leen para vincular la sesión al legajo y verificar la habilitación. */
interface PortalAccountDocument {
  userId: string;
  companyCode: string;
  employeeNumber: string;
  active: boolean;
}
export type PortalAccount = PortalAccountDocument & { id: string };

interface CompanyDocument {
  code: string;
  portalEnabled: boolean;
}
export type PortalCompany = CompanyDocument & { id: string };

const forEmployee = <T extends { companyCode: string; employeeNumber: string }>(
  documents: T[], companyCode: string, employeeNumber: string,
): T[] => documents.filter((item) => item.companyCode === companyCode && item.employeeNumber === employeeNumber);

export const portalHomeRepository = {
  async findAccountByUserId(userId: string): Promise<PortalAccount | undefined> {
    const snapshot = await db.collection('portalAccounts').where('userId', '==', userId).limit(1).get();
    const document = snapshot.docs[0];
    return document ? withId<PortalAccountDocument>(document) : undefined;
  },

  async findCompany(code: string): Promise<PortalCompany | undefined> {
    const snapshot = await db.collection('companies').where('code', '==', code).limit(1).get();
    const document = snapshot.docs[0];
    return document ? withId<CompanyDocument>(document) : undefined;
  },

  async findPolicies(companyCode: string, year: number): Promise<BenefitPolicy[]> {
    const snapshot = await db.collection(BENEFIT_POLICIES_COLLECTION.collectionName)
      .where('companyCode', '==', companyCode).get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as BenefitPolicyDocument), id: doc.id }))
      .filter((policy) => policy.year === year);
  },

  async findMovements(companyCode: string, employeeNumber: string, year: number): Promise<BalanceMovement[]> {
    const snapshot = await db.collection(BALANCE_MOVEMENTS_COLLECTION.collectionName)
      .where('employeeNumber', '==', employeeNumber).get();
    return forEmployee(
      snapshot.docs.map((doc) => ({ ...(doc.data() as BalanceMovementDocument), id: doc.id })),
      companyCode, employeeNumber,
    ).filter((movement) => movement.year === year);
  },

  async findRequests(companyCode: string, employeeNumber: string): Promise<PortalRequest[]> {
    const snapshot = await db.collection(PORTAL_REQUESTS_COLLECTION.collectionName)
      .where('employeeNumber', '==', employeeNumber).get();
    return forEmployee(
      snapshot.docs.map((doc) => ({ ...(doc.data() as PortalRequestDocument), id: doc.id })),
      companyCode, employeeNumber,
    );
  },

  async findEvents(companyCode: string, employeeNumber: string): Promise<CalendarEvent[]> {
    const snapshot = await db.collection(CALENDAR_EVENTS_COLLECTION.collectionName)
      .where('companyCode', '==', companyCode).get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as CalendarEventDocument), id: doc.id }))
      .filter((event) => event.employeeNumber === null || event.employeeNumber === employeeNumber);
  },

  async findAnnouncements(companyCode: string, employeeNumber: string): Promise<PortalAnnouncement[]> {
    const snapshot = await db.collection(PORTAL_ANNOUNCEMENTS_COLLECTION.collectionName)
      .where('companyCode', '==', companyCode).get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as PortalAnnouncementDocument), id: doc.id }))
      .filter((announcement) => announcement.employeeNumber === null || announcement.employeeNumber === employeeNumber);
  },
};
