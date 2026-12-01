import { z } from 'zod';
import { pageQuerySchema } from '../../shared/http/page.js';

export const OVERTIME_TYPES = ['PLANNED', 'WORKED'] as const;
export type OvertimeType = (typeof OVERTIME_TYPES)[number];
export const OVERTIME_STATUSES = ['PLANNED', 'PENDING', 'APPROVED', 'REJECTED'] as const;
export type OvertimeStatus = (typeof OVERTIME_STATUSES)[number];

const requiredId = z.string({ error: 'Completa este campo.' }).trim().min(1, 'Completa este campo.');
const timeSchema = z.string({ error: 'Completa este campo.' }).regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Ingresa una fecha y un horario válidos.');
const dateSchema = z.string({ error: 'Completa este campo.' }).regex(/^\d{4}-\d{2}-\d{2}$/, 'Ingresa una fecha y un horario válidos.').refine((value) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, 'Ingresa una fecha y un horario válidos.');

export const overtimeScopeSchema = z.object({
  companyId: requiredId,
  employeeId: requiredId,
});
export type OvertimeScope = z.output<typeof overtimeScopeSchema>;

export const overtimeListQuerySchema = pageQuerySchema.extend(overtimeScopeSchema.shape);
export type OvertimeListQuery = z.output<typeof overtimeListQuerySchema>;

export const overtimeCreateSchema = overtimeScopeSchema.extend({
  type: z.enum(OVERTIME_TYPES, { error: 'Selecciona un tipo válido.' }),
  date: dateSchema,
  startTime: timeSchema,
  endTime: timeSchema,
  reason: z.string({ error: 'Completa este campo.' }).trim().min(1, 'Completa este campo.'),
  requestedBy: z.string({ error: 'Completa este campo.' }).trim().min(1, 'Completa este campo.'),
}).refine((value) => value.endTime > value.startTime, {
  path: ['endTime'],
  message: 'Ingresa una fecha y un horario válidos.',
});
export type OvertimeCreate = z.output<typeof overtimeCreateSchema>;

export const overtimeCompleteSchema = overtimeScopeSchema.extend({
  startTime: timeSchema,
  endTime: timeSchema,
}).refine((value) => value.endTime > value.startTime, {
  path: ['endTime'],
  message: 'Ingresa una fecha y un horario válidos.',
});
export type OvertimeComplete = z.output<typeof overtimeCompleteSchema>;

export interface OvertimeResponse {
  id: string;
  companyId: string;
  employeeId: string;
  date: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  type: OvertimeType;
  status: OvertimeStatus;
  reason: string;
  requestedBy: string;
  rejectionReason: string | null;
  compensable: boolean;
  updatedAt: string;
}

export interface OvertimeTotals {
  availableHours: number;
  pendingHours: number;
  plannedHours: number;
}
