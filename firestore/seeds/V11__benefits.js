/**
 * Módulo: beneficios y saldos.
 * Las políticas pertenecen a una empresa; las asignaciones, al legajo vinculado a la sesión.
 * Los movimientos representan únicamente consumos o bonos aprobados por RH.
 */
const { FieldValue, Timestamp } = require("firebase-admin/firestore");

const at = (value) => Timestamp.fromDate(new Date(value));

const benefitPolicies = [
  { id: "BP-VAC-2026", companyId: "C-0001", name: "Vacaciones", unit: "DAYS", defaultAmount: 14, validFrom: "2026-01-01T00:00:00Z", expiresAt: "2027-03-31T23:59:59Z", active: true },
  { id: "BP-STUDY-2026", companyId: "C-0001", name: "Días de estudio", unit: "DAYS", defaultAmount: 10, validFrom: "2026-01-01T00:00:00Z", expiresAt: "2026-12-31T23:59:59Z", active: true },
  { id: "BP-MOVE-2026", companyId: "C-0001", name: "Días por mudanza", unit: "DAYS", defaultAmount: 2, validFrom: "2026-01-01T00:00:00Z", expiresAt: null, active: true },
  { id: "BP-BONUS-2026", companyId: "C-0001", name: "Bono anual", unit: "MONEY", defaultAmount: 120000.00, validFrom: "2026-01-01T00:00:00Z", expiresAt: "2026-12-31T23:59:59Z", active: true },
];

const benefitAssignments = [
  { id: "BA-VAC-E0001-2026", policyId: "BP-VAC-2026", employeeId: "E-0001", assignedAmount: 14, expiresAt: "2027-03-31T23:59:59Z" },
  { id: "BA-STUDY-E0001-2026", policyId: "BP-STUDY-2026", employeeId: "E-0001", assignedAmount: 10, expiresAt: "2026-12-31T23:59:59Z" },
  { id: "BA-MOVE-E0001-2026", policyId: "BP-MOVE-2026", employeeId: "E-0001", assignedAmount: 2, expiresAt: null },
  { id: "BA-BONUS-E0001-2026", policyId: "BP-BONUS-2026", employeeId: "E-0001", assignedAmount: 120000.00, expiresAt: "2026-12-31T23:59:59Z" },
];

const benefitMovements = [
  { id: "BM-VAC-0001", assignmentId: "BA-VAC-E0001-2026", type: "CONSUMPTION", amount: 5, approvedAt: "2026-07-10T14:00:00Z" },
  { id: "BM-STUDY-0001", assignmentId: "BA-STUDY-E0001-2026", type: "CONSUMPTION", amount: 2, approvedAt: "2026-09-08T14:00:00Z" },
  { id: "BM-MOVE-0001", assignmentId: "BA-MOVE-E0001-2026", type: "CONSUMPTION", amount: 1, approvedAt: "2026-10-15T14:00:00Z" },
  { id: "BM-BONUS-0001", assignmentId: "BA-BONUS-E0001-2026", type: "CONSUMPTION", amount: 30000.00, approvedAt: "2026-11-20T14:00:00Z" },
];

exports.seed = async (db) => {
  const batch = db.batch();
  for (const { id, validFrom, expiresAt, ...data } of benefitPolicies) {
    batch.set(db.collection("benefitPolicies").doc(id), {
      ...data,
      validFrom: at(validFrom),
      expiresAt: expiresAt === null ? null : at(expiresAt),
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  for (const { id, expiresAt, ...data } of benefitAssignments) {
    batch.set(db.collection("benefitAssignments").doc(id), {
      ...data,
      expiresAt: expiresAt === null ? null : at(expiresAt),
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  for (const { id, approvedAt, ...data } of benefitMovements) {
    batch.set(db.collection("benefitMovements").doc(id), {
      ...data,
      approvedAt: at(approvedAt),
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  await batch.commit();
};
