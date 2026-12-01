import { z } from 'zod';
import { pageQuerySchema } from '../../shared/http/page.js';

export const EMPLOYEE_STATUSES = ['ACTIVE', 'INACTIVE'] as const;
export const EMPLOYEE_CATEGORIES = ['JUNIOR', 'SEMI_SENIOR', 'SENIOR'] as const;
export const EMPLOYEE_DEDICATIONS = ['FULL_TIME', 'PART_TIME'] as const;
export const EMPLOYEE_WORK_MODES = ['ONSITE', 'HYBRID', 'REMOTE'] as const;
export const EMPLOYEE_MOVEMENT_TYPES = ['HIRE', 'TERMINATION', 'REHIRE'] as const;

export type EmployeeStatus = (typeof EMPLOYEE_STATUSES)[number];
export type EmployeeCategory = (typeof EMPLOYEE_CATEGORIES)[number];
export type EmployeeDedication = (typeof EMPLOYEE_DEDICATIONS)[number];
export type EmployeeWorkMode = (typeof EMPLOYEE_WORK_MODES)[number];
export type EmployeeMovementType = (typeof EMPLOYEE_MOVEMENT_TYPES)[number];

const dateSchema = z.iso.date({ error: 'Ingresa una fecha válida con formato AAAA-MM-DD.' });
const requiredText = (label: string) => z.string({ error: `${label} es obligatorio.` }).trim().min(1, `${label} es obligatorio.`).max(120, 'Usa hasta 120 caracteres.');

export const employeeListQuerySchema = pageQuerySchema.extend({
  search: z.string().trim().max(120).optional(),
  category: z.enum(EMPLOYEE_CATEGORIES).optional(),
  client: z.string().trim().max(120).optional(),
  project: z.string().trim().max(120).optional(),
  status: z.enum(EMPLOYEE_STATUSES).optional(),
});
export type EmployeeListQuery = z.output<typeof employeeListQuerySchema>;

export const employeeRequestSchema = z.object({
  firstName: requiredText('El nombre'),
  lastName: requiredText('El apellido'),
  birthDate: dateSchema,
  residenceCountry: requiredText('El país de residencia'),
  personalEmail: z.email({ error: 'Ingresa un correo personal válido.' }).transform((email) => email.toLowerCase()),
  corporateEmail: z.union([z.email({ error: 'Ingresa un correo corporativo válido.' }).transform((email) => email.toLowerCase()), z.null()]).optional(),
  hireDate: dateSchema,
  internalCategory: z.enum(EMPLOYEE_CATEGORIES, { error: 'Selecciona una categoría válida.' }),
  dedication: z.enum(EMPLOYEE_DEDICATIONS, { error: 'Selecciona una dedicación válida.' }),
  workMode: z.enum(EMPLOYEE_WORK_MODES, { error: 'Selecciona una modalidad válida.' }),
  jobRole: requiredText('El rol laboral'),
  initialAssignment: z.object({
    clientName: requiredText('El cliente'),
    projectName: requiredText('El proyecto'),
    referenceName: z.string().trim().max(120).nullable().optional(),
  }).optional(),
});
export type EmployeeRequest = z.output<typeof employeeRequestSchema>;

export const employeeMovementRequestSchema = z.object({
  effectiveDate: dateSchema,
  note: z.string().trim().max(500).nullable().optional(),
});
export type EmployeeMovementRequest = z.output<typeof employeeMovementRequestSchema>;

export interface EmployeeAssignmentResponse {
  id: string;
  employeeId: string;
  clientName: string;
  projectName: string;
  referenceName: string | null;
  startDate: string;
  endDate: string | null;
}

export interface EmployeeMovementResponse {
  id: string;
  employeeId: string;
  type: EmployeeMovementType;
  effectiveDate: string;
  note: string | null;
}

export interface EmployeeResponse {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  residenceCountry: string;
  personalEmail: string;
  corporateEmail: string | null;
  hireDate: string;
  departureDate: string | null;
  internalCategory: EmployeeCategory;
  dedication: EmployeeDedication;
  workMode: EmployeeWorkMode;
  jobRole: string;
  status: EmployeeStatus;
  assignments: EmployeeAssignmentResponse[];
  movements: EmployeeMovementResponse[];
}

export type EmployeeListItem = Omit<EmployeeResponse, 'movements'>;
