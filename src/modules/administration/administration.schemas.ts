import { z } from 'zod';
import { pageQuerySchema } from '../../shared/http/page.js';

export const PERMISSION_ACTIONS = ['VIEW', 'CREATE', 'EDIT', 'DELETE', 'APPROVE', 'REJECT', 'EXPORT'] as const;
export const PERMISSION_SCOPES = ['COMPANY', 'ASSIGNED', 'OWN'] as const;
export type PermissionAction = (typeof PERMISSION_ACTIONS)[number];
export type PermissionScope = (typeof PERMISSION_SCOPES)[number];

const roleIdSchema = z.string().regex(/^[A-Z][A-Z0-9_]{1,39}$/, 'Usa un código de rol válido.');
const rolesSchema = z.array(roleIdSchema).min(1, 'Selecciona al menos un rol.').max(20).refine((roles) => new Set(roles).size === roles.length, 'No repitas roles.');

export const administrationPageQuerySchema = pageQuerySchema;
export type AdministrationPageQuery = z.output<typeof administrationPageQuerySchema>;

export const createUserSchema = z.object({
  name: z.string().trim().min(1, 'Ingresa el nombre.').max(120),
  email: z.email('Ingresa un correo válido.').transform((email) => email.toLowerCase()),
  password: z.string().min(12, 'Usa al menos 12 caracteres.'),
  roles: rolesSchema,
});
export type CreateUserRequest = z.output<typeof createUserSchema>;

export const updateUserAccessSchema = z.object({
  active: z.boolean(),
  roles: rolesSchema,
  confirmed: z.literal(true, { error: 'Confirma el cambio de acceso.' }),
});
export type UpdateUserAccessRequest = z.output<typeof updateUserAccessSchema>;

export const createRoleSchema = z.object({
  id: roleIdSchema,
  name: z.string().trim().min(1, 'Ingresa el nombre del rol.').max(120),
  confirmed: z.literal(true, { error: 'Confirma la creación del rol.' }),
});
export type CreateRoleRequest = z.output<typeof createRoleSchema>;

export const permissionSchema = z.object({
  resource: z.string().regex(/^[A-Z][A-Z0-9_]{1,79}$/, 'Selecciona un recurso válido.'),
  actions: z.array(z.enum(PERMISSION_ACTIONS)).max(PERMISSION_ACTIONS.length).refine((actions) => new Set(actions).size === actions.length, 'No repitas acciones.'),
  scope: z.enum(PERMISSION_SCOPES),
});
export const updateRolePermissionsSchema = z.object({
  permissions: z.array(permissionSchema).max(100).refine((items) => new Set(items.map((item) => item.resource)).size === items.length, 'No repitas recursos.'),
  confirmed: z.literal(true, { error: 'Confirma el cambio de permisos.' }),
});
export type UpdateRolePermissionsRequest = z.output<typeof updateRolePermissionsSchema>;

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  active: boolean;
  roles: string[];
}
export interface RoleResponse {
  id: string;
  name: string;
  preset: boolean;
  active: boolean;
  memberIds: string[];
}
export interface PermissionResponse {
  id: string;
  roleId: string;
  resource: string;
  actions: PermissionAction[];
  scope: PermissionScope;
}
export interface RoleChangeResponse {
  id: string;
  roleId: string;
  actorId: string | null;
  actorType: string;
  action: string;
  details: Record<string, unknown>;
  changedAt: string;
}
