import { Timestamp } from 'firebase-admin/firestore';
import { ForbiddenError, BusinessRuleError } from '../../shared/errors/http-errors.js';
import { calendarRepository } from './calendar.repository.js';
import type { CalendarQuery, CalendarEventResponse, PersonalCalendarResponse } from './calendar.schemas.js';

const invalidData = (): BusinessRuleError =>
  new BusinessRuleError('INVALID_CALENDAR_DATA', 'No se pudieron validar los datos del calendario.');

const dateOnly = (value: string | Timestamp): string => {
  const date = value instanceof Timestamp ? value.toDate().toISOString().slice(0, 10) : value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    throw invalidData();
  }
  return date;
};

const isInMonth = (start: string, end: string, monthStart: string, nextMonth: string): boolean =>
  start < nextMonth && end >= monthStart;

export const calendarService = {
  async getPersonalCalendar(userId: string, query: CalendarQuery): Promise<PersonalCalendarResponse> {
    // La empresa y el legajo se obtienen exclusivamente de la sesión; nunca de la query.
    const account = await calendarRepository.findAccount(userId);
    if (!account || account.userId !== userId || account.active !== true || !account.employeeId || !account.companyCode) {
      throw new ForbiddenError('No tienes acceso al calendario.');
    }

    const [employee, company] = await Promise.all([
      calendarRepository.findEmployee(account.employeeId),
      calendarRepository.findCompany(account.companyCode),
    ]);
    if (
      !employee || employee.companyCode !== account.companyCode ||
      !company || company.code !== account.companyCode || company.portalEnabled !== true ||
      (company.enabledModules !== undefined && !company.enabledModules.includes('calendar'))
    ) {
      throw new ForbiddenError('No tienes acceso al calendario.');
    }

    const employeeName = employee.name?.trim() ||
      [employee.firstName, employee.lastName].filter((part): part is string => typeof part === 'string' && part.length > 0).join(' ').trim();
    if (!employeeName) throw invalidData();

    const monthStart = new Date(Date.UTC(query.year, query.month - 1, 1)).toISOString().slice(0, 10);
    const nextMonth = new Date(Date.UTC(query.year, query.month, 1)).toISOString().slice(0, 10);
    const [holidays, requests] = await Promise.all([
      calendarRepository.findHolidays(account.companyCode),
      calendarRepository.findRequests(account.employeeId),
    ]);

    const events: CalendarEventResponse[] = [];
    for (const holiday of holidays) {
      if (holiday.companyCode !== account.companyCode || !holiday.name?.trim()) throw invalidData();
      const date = dateOnly(holiday.date);
      if (isInMonth(date, date, monthStart, nextMonth)) {
        events.push({ id: holiday.id, name: holiday.name, type: 'HOLIDAY', startDate: date, endDate: date, days: null, status: null, requestNumber: null });
      }
    }

    for (const request of requests) {
      if (request.employeeId !== account.employeeId || request.status !== 'APPROVED' ||
          !['ABSENCE', 'VACATION', 'LEAVE'].includes(request.type)) continue;
      // Una solicitud de otra empresa nunca se muestra, aunque tenga el mismo legajo.
      if (request.companyCode !== account.companyCode) continue;
      const startDate = dateOnly(request.startDate);
      const endDate = dateOnly(request.endDate);
      if (endDate < startDate || !request.name?.trim()) throw invalidData();
      if (!isInMonth(startDate, endDate, monthStart, nextMonth)) continue;
      const days = request.days ?? null;
      if (days !== null && (!Number.isFinite(days) || days <= 0)) throw invalidData();
      events.push({
        id: request.id,
        name: request.name,
        type: 'APPROVED_ABSENCE',
        startDate,
        endDate,
        days,
        status: 'APPROVED',
        requestNumber: request.number ?? request.code ?? null,
      });
    }

    events.sort((left, right) => left.startDate.localeCompare(right.startDate) || left.id.localeCompare(right.id));
    return { employeeName, year: query.year, month: query.month, events };
  },
};
