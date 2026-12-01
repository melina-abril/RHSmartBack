export const BALANCE_CATEGORIES = ['VACATION', 'STUDY', 'RELOCATION'] as const;
export type BalanceCategory = (typeof BALANCE_CATEGORIES)[number];

export interface PortalBalanceResponse {
  category: BalanceCategory;
  assignedDays: number;
  usedDays: number;
  availableDays: number;
}

export interface VacationExpiryResponse {
  days: number;
  month: number;
  year: number;
}

export interface PortalRequestResponse {
  id: string;
  category: string;
  startDate: string;
  endDate: string;
  submittedAt: string;
  status: string;
}

export interface CalendarEventResponse {
  id: string;
  date: string;
  name: string;
  type: string;
}

export interface PortalAnnouncementResponse {
  id: string;
  publishedAt: string;
  title: string;
  summary: string;
}

/** Un saldo null significa que no hay política disponible; no equivale a cero días. */
export interface PortalHomeResponse {
  referenceDate: string;
  name: string;
  balances: Record<BalanceCategory, PortalBalanceResponse | null>;
  vacationExpiry: VacationExpiryResponse | null;
  latestRequest: PortalRequestResponse | null;
  nextCalendarEvent: CalendarEventResponse | null;
  latestAnnouncement: PortalAnnouncementResponse | null;
}
