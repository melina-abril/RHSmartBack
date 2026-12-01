/**
 * Módulo: solicitudes del colaborador. Colección requests.
 * companyId y employeeId son identificadores de la empresa y el legajo de la sesión;
 * este script no crea ni presupone documentos en otras colecciones.
 */
const { FieldValue, Timestamp } = require("firebase-admin/firestore");

const at = (value) => value === null ? null : Timestamp.fromDate(new Date(value));

const requests = [
  {
    id: "REQ-0001", companyId: "COMP-DEMO", employeeId: "E-DEMO-01",
    type: "VACATION", submittedAt: "2026-11-18T10:00:00Z",
    startDate: "2026-12-14T00:00:00Z", endDate: "2026-12-18T00:00:00Z",
    status: "PENDING", reason: "Descanso anual", resolvedAt: null,
    resolutionResult: null, rejectionReason: null
  },
  {
    id: "REQ-0002", companyId: "COMP-DEMO", employeeId: "E-DEMO-01",
    type: "PERSONAL_LEAVE", submittedAt: "2026-11-25T09:30:00Z",
    startDate: "2026-12-10T00:00:00Z", endDate: "2026-12-10T00:00:00Z",
    status: "PENDING", reason: "Trámite personal", resolvedAt: null,
    resolutionResult: null, rejectionReason: null
  },
  {
    id: "REQ-0003", companyId: "COMP-DEMO", employeeId: "E-DEMO-01",
    type: "VACATION", submittedAt: "2026-10-20T14:00:00Z",
    startDate: "2026-11-09T00:00:00Z", endDate: "2026-11-13T00:00:00Z",
    status: "APPROVED", reason: "Descanso anual", resolvedAt: "2026-10-22T11:15:00Z",
    resolutionResult: "Vacaciones aprobadas", rejectionReason: null
  },
  {
    id: "REQ-0004", companyId: "COMP-DEMO", employeeId: "E-DEMO-01",
    type: "PERSONAL_LEAVE", submittedAt: "2026-10-05T08:45:00Z",
    startDate: "2026-10-16T00:00:00Z", endDate: "2026-10-16T00:00:00Z",
    status: "REJECTED", reason: "Trámite personal", resolvedAt: "2026-10-07T16:20:00Z",
    resolutionResult: "Solicitud rechazada", rejectionReason: "La fecha solicitada no está disponible"
  }
];

exports.seed = async (db) => {
  const batch = db.batch();
  for (const { id, submittedAt, startDate, endDate, resolvedAt, ...data } of requests) {
    batch.set(db.collection("requests").doc(id), {
      ...data,
      requestNumber: id,
      submittedAt: at(submittedAt),
      startDate: at(startDate),
      endDate: at(endDate),
      resolvedAt: at(resolvedAt),
      createdAt: FieldValue.serverTimestamp()
    });
  }
  await batch.commit();
};
