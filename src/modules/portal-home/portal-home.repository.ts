import type { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { withId } from '../../shared/db/db-utils.js';

export interface BenefitPolicyDocument {
  companyCode: string;
  category: string;
  year: number;
  assignedDays: number;
  createdAt: Timestamp;
}
export type BenefitPolicy = BenefitPolicyDocument & { id: string };
export const BENEFIT_POLICIES_COLLECTION = { collectionName: 'benefitPolicies' } as const;

export interface BalanceMovementDocument {
  companyCode: string;
  employeeNumber: string;
  category: string;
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

export interface PortalHomeDocuments {
  policies: BenefitPolicy[];
  movements: BalanceMovement[];
  requests: PortalRequest[];
  events: CalendarEvent[];
  announcements: PortalAnnouncement[];
}

export interface PortalIdentity {
  companyCode: string;
  employeeNumber: string;
}

/** La vinculación con el legajo se consulta en portalAccounts; nunca se acepta del cliente. */
export const portalHomeRepository = {
  async findIdentity(userId: string): Promise<PortalIdentity | undefined> {
    const accounts = await db.collection('portalAccounts').where('userId', '==', userId).limit(2).get();
    if (accounts.size !== 1) return undefined;

    const account = accounts.docs[0]?.data();
    if (!account || account.active !== true || typeof account.companyCode !== 'string' ||
        !account.companyCode || typeof account.employeeNumber !== 'string' || !account.employeeNumber) {
      return undefined;
    }

    const companies = await db.collection('companies').where('code', '==', account.companyCode).limit(2).get();
    if (companies.size !== 1 || companies.docs[0]?.data().portalEnabled !== true) return undefined;

    return { companyCode: account.companyCode, employeeNumber: account.employeeNumber };
  },

  async findSummaryDocuments(identity: PortalIdentity): Promise<PortalHomeDocuments> {
    const byCompany = (collectionName: string) =>
      db.collection(collectionName).where('companyCode', '==', identity.companyCode).get();

    const [policies, movements, requests, events, announcements] = await Promise.all([
      byCompany(BENEFIT_POLICIES_COLLECTION.collectionName),
      byCompany(BALANCE_MOVEMENTS_COLLECTION.collectionName),
      byCompany(PORTAL_REQUESTS_COLLECTION.collectionName),
      byCompany(CALENDAR_EVENTS_COLLECTION.collectionName),
      byCompany(PORTAL_ANNOUNCEMENTS_COLLECTION.collectionName),
    ]);

    const belongsToEmployee = (employeeNumber: string): boolean => employeeNumber === identity.employeeNumber;
    const appliesToEmployee = (employeeNumber: string | null): boolean =>
      employeeNumber === null || employeeNumber === identity.employeeNumber;

    return {
      policies: policies.docs.flatMap((doc) => {
        const item = withId<BenefitPolicyDocument>(doc);
        return item ? [item] : [];
      }),
      movements: movements.docs.flatMap((doc) => {
        const item = withId<BalanceMovementDocument>(doc);
        return item && belongsToEmployee(item.employeeNumber) ? [item] : [];
      }),
      requests: requests.docs.flatMap((doc) => {
        const item = withId<PortalRequestDocument>(doc);
        return item && belongsToEmployee(item.employeeNumber) ? [item] : [];
      }),
      events: events.docs.flatMap((doc) => {
        const item = withId<CalendarEventDocument>(doc);
        return item && appliesToEmployee(item.employeeNumber) ? [item] : [];
      }),
      announcements: announcements.docs.flatMap((doc) => {
        const item = withId<PortalAnnouncementDocument>(doc);
        return item && appliesToEmployee(item.employeeNumber) ? [item] : [];
      }),
    };
  },
};
