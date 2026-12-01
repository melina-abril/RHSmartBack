import { hash } from 'bcryptjs';
import { newId, nowTimestamp, toIsoDateTime } from '../../shared/db/db-utils.js';
import { BusinessRuleError, ConflictError, NotFoundError } from '../../shared/errors/http-errors.js';
import { toPageResponse, type PageResponse } from '../../shared/http/page.js';
import { administrationRepository, type AdministrationUser, type Role, type RoleChangeLog, type RolePermission } from './administration.repository.js';
import type { AdministrationPageQuery, CreateRoleRequest, CreateUserRequest, PermissionResponse, RoleChangeResponse, RoleResponse, UpdateRolePermissionsRequest, UpdateUserAccessRequest, UserResponse } from './administration.schemas.js';

const roleResponse = (role: Role): RoleResponse => ({ id: role.id, name: role.name, preset: role.preset, active: role.active, memberIds: role.memberIds });
const permissionResponse = (permission: RolePermission): PermissionResponse => ({ id: permission.id, roleId: permission.roleId, resource: permission.resource, actions: permission.actions, scope: permission.scope });
const changeResponse = (change: RoleChangeLog): RoleChangeResponse => ({ id: change.id, roleId: change.roleId, actorId: change.actorId, actorType: change.actorType, action: change.action, details: change.details, changedAt: toIsoDateTime(change.changedAt) });
const userResponse = (user: AdministrationUser, roles: Role[]): UserResponse => ({
  id: user.id, name: user.name, email: user.email, active: user.active,
  roles: [user.role, ...roles.filter((role) => role.id !== user.role && role.memberIds.includes(user.id)).map((role) => role.id)],
});

export const administrationService = {
  async listUsers(query: AdministrationPageQuery): Promise<PageResponse<UserResponse>> {
    const [{ items, total }, roles] = await Promise.all([administrationRepository.findUsers(query), administrationRepository.allRoles()]);
    return toPageResponse(items.map((user) => userResponse(user, roles)), total, query);
  },

  async createUser(request: CreateUserRequest): Promise<UserResponse> {
    if (await administrationRepository.findUserByEmail(request.email)) throw new ConflictError('Ya existe un usuario con ese correo.', 'email');
    const roles = await administrationRepository.allRoles();
    const selected = roles.filter((role) => request.roles.includes(role.id) && role.active);
    if (selected.length !== request.roles.length) throw new BusinessRuleError('INVALID_ROLE_SELECTION', 'Selecciona únicamente roles activos y existentes.');
    const id = newId();
    const user: AdministrationUser = {
      id, name: request.name, email: request.email, passwordHash: await hash(request.password, 10),
      role: request.roles[0] ?? 'ADMIN', active: true, createdAt: nowTimestamp(),
    };
    await administrationRepository.createUser(id, user, selected);
    return userResponse(user, selected);
  },

  async updateUserAccess(id: string, request: UpdateUserAccessRequest, actorId: string): Promise<UserResponse> {
    if (!(await administrationRepository.findUser(id))) throw new NotFoundError(`No existe el usuario ${id}.`);
    try {
      await administrationRepository.updateUserAccess(id, request.active, request.roles[0] ?? 'ADMIN', request.roles, actorId);
    } catch (error) {
      if (error instanceof Error && error.message === 'LAST_ADMINISTRATOR') throw new BusinessRuleError('LAST_ADMINISTRATOR', 'Debe permanecer al menos un administrador activo.');
      if (error instanceof Error && error.message === 'INVALID_ROLE_SELECTION') throw new BusinessRuleError('INVALID_ROLE_SELECTION', 'Selecciona únicamente roles activos y existentes.');
      throw error;
    }
    const [user, roles] = await Promise.all([administrationRepository.findUser(id), administrationRepository.allRoles()]);
    if (!user) throw new NotFoundError(`No existe el usuario ${id}.`);
    return userResponse(user, roles);
  },

  async listRoles(query: AdministrationPageQuery): Promise<PageResponse<RoleResponse>> {
    const { items, total } = await administrationRepository.findRoles(query);
    return toPageResponse(items.map(roleResponse), total, query);
  },

  async createRole(request: CreateRoleRequest, actorId: string): Promise<RoleResponse> {
    if (await administrationRepository.findRole(request.id)) throw new ConflictError('Ya existe un rol con ese código.', 'id');
    return roleResponse(await administrationRepository.createRole(request.id, request.name, actorId));
  },

  async listRolePermissions(id: string): Promise<PermissionResponse[]> {
    if (!(await administrationRepository.findRole(id))) throw new NotFoundError(`No existe el rol ${id}.`);
    return (await administrationRepository.findPermissions(id)).map(permissionResponse);
  },

  async updateRolePermissions(id: string, request: UpdateRolePermissionsRequest, actorId: string): Promise<PermissionResponse[]> {
    if (!(await administrationRepository.findRole(id))) throw new NotFoundError(`No existe el rol ${id}.`);
    const previous = await administrationRepository.findPermissions(id);
    await administrationRepository.replacePermissions(id, previous, request.permissions.map((permission) => ({ roleId: id, ...permission })), actorId);
    return this.listRolePermissions(id);
  },

  async listRoleChanges(id: string, query: AdministrationPageQuery): Promise<PageResponse<RoleChangeResponse>> {
    if (!(await administrationRepository.findRole(id))) throw new NotFoundError(`No existe el rol ${id}.`);
    const { items, total } = await administrationRepository.findChanges(id, query);
    return toPageResponse(items.map(changeResponse), total, query);
  },
};
