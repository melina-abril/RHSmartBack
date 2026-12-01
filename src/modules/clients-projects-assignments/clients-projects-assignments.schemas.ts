import { z } from 'zod';
import { pageQuerySchema } from '../../shared/http/page.js';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Ingresa una fecha válida.').refine((value) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, 'Ingresa una fecha válida.');

export const assignmentStatuses = ['ACTIVE', 'FINISHED'] as const;
export type AssignmentStatus = (typeof assignmentStatuses)[number];
export const assignmentActions = ['CREATED', 'UPDATED', 'FINISHED'] as const;
export type AssignmentAction = (typeof assignmentActions)[number];

export const catalogQuerySchema = pageQuerySchema.extend({
  active: z.enum(['true', 'false']).optional(),
});
export type CatalogQuery = z.output<typeof catalogQuerySchema>;

export const projectQuerySchema = catalogQuerySchema.extend({
  countryId: z.string().min(1).optional(),
});
export type ProjectQuery = z.output<typeof projectQuerySchema>;

export const assignmentQuerySchema = pageQuerySchema.extend({
  status: z.enum(assignmentStatuses).optional(),
});
export type AssignmentQuery = z.output<typeof assignmentQuerySchema>;

export const createAssignmentSchema = z.object({
  clientId: z.string().trim().min(1, 'Selecciona un cliente.'),
  clientCountryId: z.string().trim().min(1, 'Selecciona un país.'),
  projectId: z.string().trim().min(1, 'Selecciona un proyecto.'),
  projectCountryId: z.string().trim().min(1, 'Selecciona un país del proyecto.'),
  projectContactId: z.string().trim().min(1).nullable().optional(),
  role: z.string().trim().min(1, 'Ingresa un rol.').max(120),
  startDate: dateSchema,
});
export type CreateAssignmentRequest = z.output<typeof createAssignmentSchema>;

export const updateAssignmentSchema = z.object({
  clientCountryId: z.string().trim().min(1),
  projectCountryId: z.string().trim().min(1),
  projectContactId: z.string().trim().min(1).nullable(),
  role: z.string().trim().min(1, 'Ingresa un rol.').max(120),
  startDate: dateSchema,
  endDate: dateSchema.nullable(),
});
export type UpdateAssignmentRequest = z.output<typeof updateAssignmentSchema>;

export const finishAssignmentSchema = z.object({ endDate: dateSchema });
export type FinishAssignmentRequest = z.output<typeof finishAssignmentSchema>;

export const assignmentParamsSchema = z.object({
  id: z.string().min(1),
  assignmentId: z.string().min(1),
});

export interface ClientResponse { id: string; name: string; active: boolean }
export interface CountryResponse { id: string; clientId: string; countryCode: string; countryName: string; active: boolean }
export interface ProjectResponse { id: string; clientId: string; name: string; active: boolean }
export interface ContactResponse { id: string; projectId: string; name: string; email: string; active: boolean }

export interface AssignmentValues {
  clientId: string;
  clientCountryId: string;
  projectId: string;
  projectCountryId: string;
  projectContactId: string | null;
  clientName: string;
  countryName: string;
  projectName: string;
  projectContactName: string | null;
  role: string;
  startDate: string;
  endDate: string | null;
  status: AssignmentStatus;
}
export interface AssignmentResponse extends AssignmentValues {
  id: string;
  employeeId: string;
  updatedAt: string;
}
export interface AssignmentChangeResponse {
  id: string;
  assignmentId: string;
  employeeId: string;
  actorId: string;
  action: AssignmentAction;
  occurredAt: string;
  before: AssignmentValues | null;
  after: AssignmentValues;
}
