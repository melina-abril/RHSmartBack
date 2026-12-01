import { newId, toIsoDate, toIsoDateTime, toTimestamp } from '../../shared/db/db-utils.js';
import { NotFoundError } from '../../shared/errors/http-errors.js';
import { toPageResponse, type PageResponse } from '../../shared/http/page.js';
import { overtimeRepository, type Overtime } from './overtime.repository.js';
import type { OvertimeComplete, OvertimeCreate, OvertimeListQuery, OvertimeResponse, OvertimeScope, OvertimeTotals } from './overtime.schemas.js';

const duration = (start: string, end: string): number => {
  const minutes = (time: string): number => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  return (minutes(end) - minutes(start)) / 60;
};

const toResponse = (record: Overtime): OvertimeResponse => ({
  id: record.id,
  companyId: record.companyId,
  employeeId: record.employeeId,
  date: toIsoDate(record.date),
  startTime: record.startTime,
  endTime: record.endTime,
  durationHours: record.durationHours,
  type: record.type,
  status: record.status,
  reason: record.reason,
  requestedBy: record.requestedBy,
  rejectionReason: record.rejectionReason,
  compensable: record.type === 'WORKED' && record.status === 'APPROVED',
  updatedAt: toIsoDateTime(record.updatedAt),
});

export const overtimeService = {
  async list(query: OvertimeListQuery, userId: string): Promise<PageResponse<OvertimeResponse> & { totals: OvertimeTotals }> {
    await overtimeRepository.verifyAccess(userId, query);
    const [{ items, total }, records] = await Promise.all([
      overtimeRepository.findPage(query),
      overtimeRepository.findAllForTotals(query),
    ]);
    const totals: OvertimeTotals = { availableHours: 0, pendingHours: 0, plannedHours: 0 };
    for (const record of records) {
      if (record.type === 'WORKED' && record.status === 'APPROVED') totals.availableHours += record.durationHours;
      if (record.type === 'WORKED' && record.status === 'PENDING') totals.pendingHours += record.durationHours;
      if (record.type === 'PLANNED' && record.status === 'PLANNED') totals.plannedHours += record.durationHours;
    }
    return { ...toPageResponse(items.map(toResponse), total, query), totals };
  },

  async get(id: string, scope: OvertimeScope, userId: string): Promise<OvertimeResponse> {
    await overtimeRepository.verifyAccess(userId, scope);
    const record = await overtimeRepository.findById(id, scope);
    if (!record) throw new NotFoundError('El registro no está disponible.');
    return toResponse(record);
  },

  async create(request: OvertimeCreate, userId: string): Promise<OvertimeResponse> {
    await overtimeRepository.verifyAccess(userId, request);
    const record = await overtimeRepository.insert(newId(), {
      companyId: request.companyId,
      employeeId: request.employeeId,
      date: toTimestamp(`${request.date}T00:00:00.000Z`),
      startTime: request.startTime,
      endTime: request.endTime,
      durationHours: duration(request.startTime, request.endTime),
      type: request.type,
      status: request.type === 'PLANNED' ? 'PLANNED' : 'PENDING',
      reason: request.reason,
      requestedBy: request.requestedBy,
      rejectionReason: null,
    });
    return toResponse(record);
  },

  async complete(id: string, request: OvertimeComplete, userId: string): Promise<OvertimeResponse> {
    await overtimeRepository.verifyAccess(userId, request);
    return toResponse(await overtimeRepository.complete(
      id, request, request.startTime, request.endTime, duration(request.startTime, request.endTime),
    ));
  },
};
