import { z } from 'zod';

/** Inicio identifica al colaborador exclusivamente mediante la sesión. */
export const portalSummaryQuerySchema = z.object({}).strict();

export const PORTAL_BALANCE_CATEGORIES = ['VACATION', 'STUDY', 'RELOCATION'] as const;
export type PortalBalanceCategory = (typeof PORTAL_BALANCE_CATEGORIES)[number];

export interface PortalBalanceResponse {
  category: PortalBalanceCategory;
  assignedDays: number;
  usedDays: number;
  availableDays: number;
}

export interface VacationExpiryResponse {
  days: number;
  month: number;
  year: number;
}

export interface PortalRequestSummaryResponse {
  id: string;
  category: string;
  startDate: string;
  endDate: string;
  submittedAt: string;
  status: string;
}

export interface CalendarEventSummaryResponse {
  id: string;
  date: string;
  name: string;
  type: string;
}

export interface PortalAnnouncementSummaryResponse {
  id: string;
  publishedAt: string;
  title: string;
  summary: string;
}

export interface PortalSummaryResponse {
  referenceDate: string;
  name: string;
  balances: Record<PortalBalanceCategory, PortalBalanceResponse | null>;
  vacationExpiry: VacationExpiryResponse | null;
  latestRequest: PortalRequestSummaryResponse | null;
  nextCalendarEvent: CalendarEventSummaryResponse | null;
  latestAnnouncement: PortalAnnouncementSummaryResponse | null;
}
