import type { CurrentUser } from '../../shared/auth/current-user.js';
import { toIsoDateTime } from '../../shared/db/db-utils.js';
import { ForbiddenError } from '../../shared/errors/http-errors.js';
import { portalHomeRepository, type BalanceMovement, type PortalRequest } from './portal-home.repository.js';
import {
  PORTAL_BALANCE_CATEGORIES,
  type PortalBalanceCategory,
  type PortalBalanceResponse,
  type PortalSummaryResponse,
} from './portal-home.schemas.js';

const approvedDays = (requests: PortalRequest[], category: PortalBalanceCategory, year: number): number =>
  requests.filter((request) => request.category === category && request.status === 'APPROVED'
    && request.startDate.toDate().getUTCFullYear() === year)
    .reduce((days, request) => {
      const start = request.startDate.toMillis();
      const end = request.endDate.toMillis();
      return days + Math.max(0, Math.floor((end - start) / 86_400_000) + 1);
    }, 0);

const balanceFor = (
  category: PortalBalanceCategory,
  assignedDays: number | undefined,
  movements: BalanceMovement[],
  requests: PortalRequest[],
  year: number,
): PortalBalanceResponse | null => {
  if (assignedDays === undefined) return null;
  const usedMovements = movements.filter((movement) => movement.category === category && movement.kind === 'USED');
  // Las aprobaciones pueden estar reflejadas en movimientos: no se cuentan dos veces.
  const usedDays = usedMovements.length > 0
    ? usedMovements.reduce((total, movement) => total + movement.days, 0)
    : approvedDays(requests, category, year);
  return { category, assignedDays, usedDays, availableDays: Math.max(0, assignedDays - usedDays) };
};

export const portalHomeService = {
  async getSummary(user: CurrentUser): Promise<PortalSummaryResponse> {
    const account = await portalHomeRepository.findAccountByUserId(user.id);
    if (!account?.active || !account.companyCode || !account.employeeNumber) {
      throw new ForbiddenError('Tu sesión no está vinculada a un legajo habilitado.');
    }
    const company = await portalHomeRepository.findCompany(account.companyCode);
    if (!company?.portalEnabled) throw new ForbiddenError('El portal no está habilitado para tu empresa.');

    const now = new Date();
    const year = now.getUTCFullYear();
    const { companyCode, employeeNumber } = account;
    const [policies, movements, requests, events, announcements] = await Promise.all([
      portalHomeRepository.findPolicies(companyCode, year),
      portalHomeRepository.findMovements(companyCode, employeeNumber, year),
      portalHomeRepository.findRequests(companyCode, employeeNumber),
      portalHomeRepository.findEvents(companyCode, employeeNumber),
      portalHomeRepository.findAnnouncements(companyCode, employeeNumber),
    ]);

    const vacationPolicy = policies.find((policy) => policy.category === 'VACATION');
    const studyPolicy = policies.find((policy) => policy.category === 'STUDY');
    const relocationPolicy = policies.find((policy) => policy.category === 'RELOCATION');
    const balances: Record<PortalBalanceCategory, PortalBalanceResponse | null> = {
      VACATION: balanceFor(PORTAL_BALANCE_CATEGORIES[0], vacationPolicy?.assignedDays, movements, requests, year),
      STUDY: balanceFor(PORTAL_BALANCE_CATEGORIES[1], studyPolicy?.assignedDays, movements, requests, year),
      RELOCATION: balanceFor(PORTAL_BALANCE_CATEGORIES[2], relocationPolicy?.assignedDays, movements, requests, year),
    };

    const expiry = movements.filter((movement) => movement.category === 'VACATION'
      && movement.kind === 'EXPIRY_BUCKET' && movement.expiresAt !== null
      && movement.expiresAt.toMillis() >= now.getTime())
      .sort((a, b) => (a.expiresAt?.toMillis() ?? 0) - (b.expiresAt?.toMillis() ?? 0))[0];
    const expiryDate = expiry?.expiresAt?.toDate();
    const expiringDays = Math.min(balances.VACATION?.availableDays ?? 0, expiry?.days ?? 0);
    const latestRequest = [...requests].sort((a, b) => b.submittedAt.toMillis() - a.submittedAt.toMillis())[0];
    const nextEvent = events.filter((event) => event.date.toMillis() >= now.getTime())
      .sort((a, b) => a.date.toMillis() - b.date.toMillis())[0];
    const latestAnnouncement = [...announcements]
      .filter((announcement) => announcement.publishedAt.toMillis() <= now.getTime())
      .sort((a, b) => b.publishedAt.toMillis() - a.publishedAt.toMillis())[0];

    return {
      referenceDate: now.toISOString().slice(0, 10),
      name: user.name,
      balances,
      vacationExpiry: expiryDate && expiringDays > 0
        ? { days: expiringDays, month: expiryDate.getUTCMonth() + 1, year: expiryDate.getUTCFullYear() }
        : null,
      latestRequest: latestRequest ? {
        id: latestRequest.id,
        category: latestRequest.category,
        startDate: latestRequest.startDate.toDate().toISOString().slice(0, 10),
        endDate: latestRequest.endDate.toDate().toISOString().slice(0, 10),
        submittedAt: toIsoDateTime(latestRequest.submittedAt),
        status: latestRequest.status,
      } : null,
      nextCalendarEvent: nextEvent ? {
        id: nextEvent.id,
        date: nextEvent.date.toDate().toISOString().slice(0, 10),
        name: nextEvent.name,
        type: nextEvent.type,
      } : null,
      latestAnnouncement: latestAnnouncement ? {
        id: latestAnnouncement.id,
        publishedAt: toIsoDateTime(latestAnnouncement.publishedAt),
        title: latestAnnouncement.title,
        summary: latestAnnouncement.summary,
      } : null,
    };
  },
};
