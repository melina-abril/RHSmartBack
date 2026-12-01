import type { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { countOf, nowTimestamp, withId } from '../../shared/db/db-utils.js';
import { offsetOf } from '../../shared/http/page.js';
import type { AdministrationPageQuery, PermissionAction, PermissionScope } from './administration.schemas.js';

export interface AdministrationUserDocument {
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  active: boolean;
  createdAt: Timestamp;
}
export type AdministrationUser = AdministrationUserDocument & { id: string };
export interface RoleDocument {
  name: string;
  preset: boolean;
  active: boolean;
  memberIds: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
export type Role = RoleDocument & { id: string };
export interface RolePermissionDocument {
  roleId: string;
  resource: string;
  actions: PermissionAction[];
  scope: PermissionScope;
  createdAt: Timestamp;
}
export type RolePermission = RolePermissionDocument & { id: string };
export interface RoleChangeLogDocument {
  roleId: string;
  actorId: string | null;
  actorType: string;
  action: string;
  details: Record<string, unknown>;
  changedAt: Timestamp;
}
export type RoleChangeLog = RoleChangeLogDocument & { id: string };

export const USERS_COLLECTION = { collectionName: 'users' } as const;
export const ROLES_COLLECTION = { collectionName: 'roles' } as const;
export const ROLE_PERMISSIONS_COLLECTION = { collectionName: 'rolePermissions' } as const;
export const ROLE_CHANGE_LOGS_COLLECTION = { collectionName: 'roleChangeLogs' } as const;

const users = () => db.collection(USERS_COLLECTION.collectionName);
const roles = () => db.collection(ROLES_COLLECTION.collectionName);
const permissions = () => db.collection(ROLE_PERMISSIONS_COLLECTION.collectionName);
const changes = () => db.collection(ROLE_CHANGE_LOGS_COLLECTION.collectionName);

export const administrationRepository = {
  async findUsers(query: AdministrationPageQuery): Promise<{ items: AdministrationUser[]; total: number }> {
    const base = users().orderBy('email');
    const [snapshot, total] = await Promise.all([base.offset(offsetOf(query)).limit(query.size).get(), countOf(base)]);
    return { items: snapshot.docs.map((doc) => ({ ...(doc.data() as AdministrationUserDocument), id: doc.id })), total };
  },

  async findUser(id: string): Promise<AdministrationUser | undefined> {
    return withId<AdministrationUserDocument>(await users().doc(id).get());
  },

  async findUserByEmail(email: string): Promise<AdministrationUser | undefined> {
    const snapshot = await users().where('email', '==', email).limit(1).get();
    const doc = snapshot.docs[0];
    return doc ? { ...(doc.data() as AdministrationUserDocument), id: doc.id } : undefined;
  },

  async findRoles(query: AdministrationPageQuery): Promise<{ items: Role[]; total: number }> {
    const base = roles().orderBy('name');
    const [snapshot, total] = await Promise.all([base.offset(offsetOf(query)).limit(query.size).get(), countOf(base)]);
    return { items: snapshot.docs.map((doc) => ({ ...(doc.data() as RoleDocument), id: doc.id })), total };
  },

  async allRoles(): Promise<Role[]> {
    const snapshot = await roles().get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as RoleDocument), id: doc.id }));
  },

  async findRole(id: string): Promise<Role | undefined> {
    return withId<RoleDocument>(await roles().doc(id).get());
  },

  async findPermissions(roleId: string): Promise<RolePermission[]> {
    const snapshot = await permissions().where('roleId', '==', roleId).get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as RolePermissionDocument), id: doc.id }));
  },

  async findChanges(roleId: string, query: AdministrationPageQuery): Promise<{ items: RoleChangeLog[]; total: number }> {
    // Índice compuesto necesario: roleId ASC, changedAt DESC.
    const base = changes().where('roleId', '==', roleId).orderBy('changedAt', 'desc');
    const [snapshot, total] = await Promise.all([base.offset(offsetOf(query)).limit(query.size).get(), countOf(base)]);
    return { items: snapshot.docs.map((doc) => ({ ...(doc.data() as RoleChangeLogDocument), id: doc.id })), total };
  },

  async createUser(id: string, document: AdministrationUserDocument, selectedRoles: Role[]): Promise<void> {
    const batch = db.batch();
    batch.create(users().doc(id), document);
    for (const role of selectedRoles) {
      batch.update(roles().doc(role.id), { memberIds: [...new Set([...role.memberIds, id])], updatedAt: nowTimestamp() });
    }
    await batch.commit();
  },

  async updateUserAccess(id: string, active: boolean, primaryRole: string, selectedRoleIds: string[], actorId: string): Promise<void> {
    await db.runTransaction(async (trx) => {
      const userRef = users().doc(id);
      const userSnapshot = await trx.get(userRef);
      if (!userSnapshot.exists) return;
      const roleSnapshot = await trx.get(roles());
      const administratorSnapshot = await trx.get(users().where('role', '==', 'ADMIN'));
      const current = userSnapshot.data() as AdministrationUserDocument;
      const allRoles = roleSnapshot.docs.map((doc) => ({ ...(doc.data() as RoleDocument), id: doc.id }));
      const selected = allRoles.filter((role) => selectedRoleIds.includes(role.id));
      if (selected.length !== selectedRoleIds.length || selected.some((role) => !role.active)) {
        throw new Error('INVALID_ROLE_SELECTION');
      }
      const activeAdministratorIds = new Set(administratorSnapshot.docs.filter((doc) => (doc.data() as AdministrationUserDocument).active).map((doc) => doc.id));
      for (const role of allRoles) {
        if (role.id === 'ADMIN') {
          for (const memberId of role.memberIds) {
            if (memberId === id ? current.active : (administratorSnapshot.docs.find((doc) => doc.id === memberId)?.data() as AdministrationUserDocument | undefined)?.active) activeAdministratorIds.add(memberId);
          }
        }
      }
      if (activeAdministratorIds.has(id) && (!active || !selectedRoleIds.includes('ADMIN')) && activeAdministratorIds.size <= 1) {
        throw new Error('LAST_ADMINISTRATOR');
      }
      trx.update(userRef, { active, role: primaryRole, updatedAt: nowTimestamp() });
      for (const role of allRoles) {
        const members = role.memberIds.filter((memberId) => memberId !== id);
        if (selectedRoleIds.includes(role.id)) members.push(id);
        if (members.length !== role.memberIds.length || members.some((memberId, index) => memberId !== role.memberIds[index])) {
          trx.update(roles().doc(role.id), { memberIds: members, updatedAt: nowTimestamp() });
        }
      }
      const logRef = changes().doc();
      trx.create(logRef, {
        roleId: primaryRole, actorId, actorType: 'USER', action: 'UPDATE_USER_ACCESS',
        details: { userId: id, previousActive: current.active, previousRole: current.role, active, roles: selectedRoleIds },
        changedAt: nowTimestamp(),
      } satisfies RoleChangeLogDocument);
    });
  },

  async createRole(id: string, name: string, actorId: string): Promise<Role> {
    const now = nowTimestamp();
    const document: RoleDocument = { name, preset: false, active: true, memberIds: [], createdAt: now, updatedAt: now };
    const batch = db.batch();
    batch.create(roles().doc(id), document);
    batch.create(changes().doc(), { roleId: id, actorId, actorType: 'USER', action: 'CREATE_ROLE', details: { name }, changedAt: now } satisfies RoleChangeLogDocument);
    await batch.commit();
    return { ...document, id };
  },

  async replacePermissions(roleId: string, previous: RolePermission[], next: Omit<RolePermissionDocument, 'createdAt'>[], actorId: string): Promise<void> {
    const batch = db.batch();
    for (const permission of previous) batch.delete(permissions().doc(permission.id));
    const now = nowTimestamp();
    for (const permission of next) {
      batch.create(permissions().doc(`${roleId}-${permission.resource}`), { ...permission, createdAt: now } satisfies RolePermissionDocument);
    }
    batch.create(changes().doc(), {
      roleId, actorId, actorType: 'USER', action: 'UPDATE_PERMISSIONS',
      details: {
        previous: previous.map(({ resource, actions, scope }) => ({ resource, actions, scope })),
        next: next.map(({ resource, actions, scope }) => ({ resource, actions, scope })),
      },
      changedAt: now,
    } satisfies RoleChangeLogDocument);
    await batch.commit();
  },
};
