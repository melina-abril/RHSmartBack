import type { CurrentUser } from '../../shared/auth/current-user.js';
import { toIsoDateTime } from '../../shared/db/db-utils.js';
import { ForbiddenError } from '../../shared/errors/http-errors.js';
import { portalHomeRepository } from './portal-home.repository.js';
import type { BalanceMovement, CalendarEvent, PortalAnnouncement, PortalRequest } from './portal-home.repository.js';
import { BALANCE_CATEGORIES } from './portal-home.schemas.js';
import type { BalanceCategory, PortalBalanceResponse, PortalHomeResponse } from './portal-home.schemas.js';

const timestampMillis = (value: { toMillis(): number }): number => value.toMillis();

export const portalHomeService = {
  async get(user: CurrentUser): Promise<PortalHomeResponse> {
    const identity = await portalHomeRepository.findIdentity(user.id);
    if (!identity) throw new ForbiddenError('No tienes un legajo vinculado a un portal habilitado.');

    const reference = new Date();
    const year = reference.getUTCFullYear();
    const { policies, movements, requests, events, announcements } =
      await portalHomeRepository.findSummaryDocuments(identity);

    const balances = {} as Record<BalanceCategory, PortalBalanceResponse | null>;
    for (const category of BALANCE_CATEGORIES) {
      const policy = policies.find((item) => item.year === year && item.category === category);
      if (!policy) {
        balances[category] = null;
        continue;
      }

      const usedMovements = movements.filter((item) =>
        item.year === year && item.category === category && item.kind === 'USED');
      const recordedDays = usedMovements.reduce((total, item) => total + item.days, 0);
      // En ausencia de movimientos de uso, las solicitudes aprobadas aportan el descuento.
      const approvedDays = usedMovements.length === 0
        ? requests.filter((item) => item.category === category && item.status === 'APPROVED' &&
            item.startDate.toDate().getUTCFullYear() === year)
          .reduce((total, item) => {
            const start = Date.UTC(item.startDate.toDate().getUTCFullYear(),
              item.startDate.toDate().getUTCMonth(), item.startDate.toDate().getUTCDate());
            const end = Date.UTC(item.endDate.toDate().getUTCFullYear(),
              item.endDate.toDate().getUTCMonth(), item.endDate.toDate().getUTCDate());
            return total + Math.max(0, Math.floor((end - start) / 86_400_000) + 1);
          }, 0)
        : 0;
      const usedDays = recordedDays + approvedDays;
      balances[category] = {
        category,
        assignedDays: policy.assignedDays,
        usedDays,
        availableDays: Math.max(0, policy.assignedDays - usedDays),
      };
    }

    const vacation = balances.VACATION;
    const nextExpiry: BalanceMovement | undefined = movements
      .filter((item) => item.category === 'VACATION' && item.kind === 'EXPIRY_BUCKET' &&
        item.expiresAt !== null && item.expiresAt.toMillis() >= reference.getTime())
      .sort((a, b) => (a.expiresAt?.toMillis() ?? 0) - (b.expiresAt?.toMillis() ?? 0))[0];
    const expiryDate = nextExpiry?.expiresAt?.toDate();
    const vacationExpiry = vacation && nextExpiry && expiryDate && vacation.availableDays > 0
      ? {
          days: Math.min(nextExpiry.days, vacation.availableDays),
          month: expiryDate.getUTCMonth() + 1,
          year: expiryDate.getUTCFullYear(),
        }
      : null;

    const latest: PortalRequest | undefined = [...requests]
      .sort((a, b) => timestampMillis(b.submittedAt) - timestampMillis(a.submittedAt))[0];
    const upcoming: CalendarEvent | undefined = events
      .filter((item) => item.date.toMillis() >= reference.getTime() &&
        (item.type === 'HOLIDAY' ||
          (item.type === 'APPROVED_ABSENCE' && item.employeeNumber === identity.employeeNumber)))
      .sort((a, b) => timestampMillis(a.date) - timestampMillis(b.date))[0];
    const announcement: PortalAnnouncement | undefined = [...announcements]
      .filter((item) => item.publishedAt.toMillis() <= reference.getTime())
      .sort((a, b) => timestampMillis(b.publishedAt) - timestampMillis(a.publishedAt))[0];

    return {
      referenceDate: reference.toISOString().slice(0, 10),
      name: user.name,
      balances,
      vacationExpiry,
      latestRequest: latest ? {
        id: latest.id,
        category: latest.category,
        startDate: latest.startDate.toDate().toISOString().slice(0, 10),
        endDate: latest.endDate.toDate().toISOString().slice(0, 10),
        submittedAt: toIsoDateTime(latest.submittedAt),
        status: latest.status,
      } : null,
      nextCalendarEvent: upcoming ? {
        id: upcoming.id,
        date: upcoming.date.toDate().toISOString().slice(0, 10),
        name: upcoming.name,
        type: upcoming.type,
      } : null,
      latestAnnouncement: announcement ? {
        id: announcement.id,
        publishedAt: toIsoDateTime(announcement.publishedAt),
        title: announcement.title,
        summary: announcement.summary,
      } : null,
    };
  },
};
