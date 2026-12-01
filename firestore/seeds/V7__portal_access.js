/**
 * Módulo: acceso al portal. Colecciones companies y portalAccounts.
 * Las cuentas se identifican por empresa y número de legajo; los ceros iniciales se conservan.
 * Contraseña de las cuentas de ejemplo: Demo1234!
 */
const { FieldValue } = require("firebase-admin/firestore");

const DEMO_PASSWORD_HASH = "$2a$10$9AUdMo6RBfpxzRLfrxdQXucbXGPUNKmg.wBNdwquULzzE7612QhGO";

const companies = [
  { id: "COMP-001", name: "Empresa Demo Norte", portalEnabled: true },
  { id: "COMP-002", name: "Empresa Demo Sur", portalEnabled: true },
  { id: "COMP-003", name: "Empresa Demo Centro", portalEnabled: false },
];

const portalAccounts = [
  { id: "COMP-001-00042", companyId: "COMP-001", employeeNumber: "00042", active: true },
  { id: "COMP-002-00107", companyId: "COMP-002", employeeNumber: "00107", active: true },
  { id: "COMP-003-00018", companyId: "COMP-003", employeeNumber: "00018", active: true },
];

exports.seed = async (db) => {
  const batch = db.batch();
  for (const { id, ...data } of companies) {
    batch.set(db.collection("companies").doc(id), {
      ...data,
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  for (const { id, ...data } of portalAccounts) {
    batch.set(db.collection("portalAccounts").doc(id), {
      ...data,
      passwordHash: DEMO_PASSWORD_HASH,
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  await batch.commit();
};
