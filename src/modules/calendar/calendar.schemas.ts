import { z } from 'zod';

export const calendarQuerySchema = z.object({
  year: z.coerce.number<number>({ error: 'Ingresa un año válido.' }).int().min(2000).max(2100),
  month: z.coerce.number<number>({ error: 'Ingresa un mes válido.' }).int().min(1).max(12),
});

export type CalendarQuery = z.output<typeof calendarQuerySchema>;
export type CalendarEventType = 'HOLIDAY' | 'APPROVED_ABSENCE';

export interface CalendarEventResponse {
  id: string;
  name: string;
  type: CalendarEventType;
  startDate: string;
  endDate: string;
  days: number | null;
  status: 'APPROVED' | null;
  requestNumber: string | null;
}

export interface PersonalCalendarResponse {
  employeeName: string;
  year: number;
  month: number;
  events: CalendarEventResponse[];
}
