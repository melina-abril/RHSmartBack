/**
 * Módulo: horas extras. Colección overtimeRecords.
 * companyId y employeeId son los identificadores de empresa y legajo vinculados a la sesión.
 * Una previsión se completa actualizando este mismo documento, sin crear otro registro.
 */
const { FieldValue, Timestamp } = require("firebase-admin/firestore");

const date = (value) => Timestamp.fromDate(new Date(`${value}T00:00:00Z`));
const at = (value) => Timestamp.fromDate(new Date(value));

const records = [
  { id: "OT-0001", companyId: "COMP-001", employeeId: "EMP-001", date: "2026-12-10", startTime: "18:00", endTime: "20:00", durationHours: 2, type: "PLANNED", status: "PLANNED", reason: "Preparación del cierre mensual", requestedBy: "Coordinación de operaciones", rejectionReason: null, updatedAt: "2026-12-01T10:00:00Z" },
  { id: "OT-0002", companyId: "COMP-001", employeeId: "EMP-001", date: "2026-11-27", startTime: "17:30", endTime: "19:00", durationHours: 1.5, type: "WORKED", status: "PENDING", reason: "Soporte durante el cierre", requestedBy: "Coordinación de operaciones", rejectionReason: null, updatedAt: "2026-11-28T09:00:00Z" },
  { id: "OT-0003", companyId: "COMP-001", employeeId: "EMP-001", date: "2026-11-20", startTime: "18:00", endTime: "21:00", durationHours: 3, type: "WORKED", status: "APPROVED", reason: "Atención de una incidencia", requestedBy: "Jefatura de soporte", rejectionReason: null, updatedAt: "2026-11-22T14:00:00Z" },
  { id: "OT-0004", companyId: "COMP-001", employeeId: "EMP-001", date: "2026-11-14", startTime: "17:00", endTime: "18:00", durationHours: 1, type: "WORKED", status: "REJECTED", reason: "Revisión de documentación", requestedBy: "Jefatura de soporte", rejectionReason: "El horario informado no coincide con el registro de asistencia.", updatedAt: "2026-11-16T11:00:00Z" },
  { id: "OT-0005", companyId: "COMP-001", employeeId: "EMP-002", date: "2026-11-25", startTime: "18:00", endTime: "19:30", durationHours: 1.5, type: "WORKED", status: "APPROVED", reason: "Entrega de un informe", requestedBy: "Coordinación de proyectos", rejectionReason: null, updatedAt: "2026-11-27T12:00:00Z" },
];

exports.seed = async (db) => {
  const batch = db.batch();
  for (const { id, date: recordDate, updatedAt, ...data } of records) {
    batch.set(db.collection("overtimeRecords").doc(id), {
      ...data,
      date: date(recordDate),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: at(updatedAt),
    });
  }
  await batch.commit();
};
