/**
 * Módulo: administración de roles y permisos.
 * Las asignaciones iniciales de users.role las gestiona el core y el alta de administradores;
 * memberIds permite asignar roles adicionales sin referenciar usuarios inexistentes en el seed.
 */
const { FieldValue, Timestamp } = require("firebase-admin/firestore");

const at = (value) => Timestamp.fromDate(new Date(value));

const roles = [
  { id: "ADMIN", name: "Administrador", preset: true, active: true, memberIds: [] },
  { id: "HR", name: "Recursos Humanos", preset: true, active: true, memberIds: [] },
  { id: "OPERATIONS", name: "Operaciones", preset: true, active: true, memberIds: [] },
  { id: "AUDITOR", name: "Auditor", preset: false, active: true, memberIds: [] },
];

const rolePermissions = [
  { id: "ADMIN-EMPLOYEES", roleId: "ADMIN", resource: "EMPLOYEES", actions: ["VIEW", "CREATE", "EDIT", "DELETE", "EXPORT"], scope: "COMPANY" },
  { id: "ADMIN-IMPORT-EMPLOYEES", roleId: "ADMIN", resource: "IMPORT_EMPLOYEES", actions: ["CREATE", "EDIT"], scope: "COMPANY" },
  { id: "ADMIN-IMPORT-SALARIES", roleId: "ADMIN", resource: "IMPORT_SALARIES", actions: ["CREATE", "EDIT"], scope: "COMPANY" },
  { id: "HR-EMPLOYEES", roleId: "HR", resource: "EMPLOYEES", actions: ["VIEW", "CREATE", "EDIT", "EXPORT"], scope: "COMPANY" },
  { id: "HR-IMPORT-EMPLOYEES", roleId: "HR", resource: "IMPORT_EMPLOYEES", actions: ["CREATE"], scope: "COMPANY" },
  { id: "OPERATIONS-PROJECTS", roleId: "OPERATIONS", resource: "PROJECTS", actions: ["VIEW", "EDIT"], scope: "ASSIGNED" },
  { id: "OPERATIONS-REQUESTS", roleId: "OPERATIONS", resource: "REQUESTS", actions: ["VIEW", "APPROVE", "REJECT"], scope: "ASSIGNED" },
  { id: "AUDITOR-EMPLOYEES", roleId: "AUDITOR", resource: "EMPLOYEES", actions: ["VIEW"], scope: "OWN" },
];

const roleChangeLogs = [
  { id: "RCL-0001", roleId: "ADMIN", actorId: null, actorType: "SYSTEM", action: "CREATE_ROLE", details: { preset: true }, changedAt: "2026-12-01T09:00:00Z" },
  { id: "RCL-0002", roleId: "HR", actorId: null, actorType: "SYSTEM", action: "CREATE_ROLE", details: { preset: true }, changedAt: "2026-12-01T09:01:00Z" },
  { id: "RCL-0003", roleId: "OPERATIONS", actorId: null, actorType: "SYSTEM", action: "CREATE_ROLE", details: { preset: true }, changedAt: "2026-12-01T09:02:00Z" },
  { id: "RCL-0004", roleId: "AUDITOR", actorId: null, actorType: "SYSTEM", action: "CREATE_ROLE", details: { preset: false }, changedAt: "2026-12-01T09:03:00Z" },
];

exports.seed = async (db) => {
  const batch = db.batch();
  for (const { id, ...data } of roles) {
    batch.set(db.collection("roles").doc(id), {
      ...data,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
  for (const { id, ...data } of rolePermissions) {
    batch.set(db.collection("rolePermissions").doc(id), {
      ...data,
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  for (const { id, changedAt, ...data } of roleChangeLogs) {
    batch.set(db.collection("roleChangeLogs").doc(id), {
      ...data,
      changedAt: at(changedAt),
    });
  }
  await batch.commit();
};
