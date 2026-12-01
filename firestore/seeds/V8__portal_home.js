/**
 * Módulo portal-home: políticas, movimientos y novedades para el Inicio del colaborador.
 * companyCode y employeeNumber son identificadores de negocio que se comparan con la sesión;
 * no son referencias a documentos de otras colecciones.
 */
const { FieldValue, Timestamp } = require("firebase-admin/firestore");

const at = (value) => Timestamp.fromDate(new Date(value));

const benefitPolicies = [
  { id: "DEMO-VACATION-2026", companyCode: "DEMO-COMPANY", category: "VACATION", year: 2026, assignedDays: 14 },
  { id: "DEMO-STUDY-2026", companyCode: "DEMO-COMPANY", category: "STUDY", year: 2026, assignedDays: 10 },
  { id: "DEMO-RELOCATION-2026", companyCode: "DEMO-COMPANY", category: "RELOCATION", year: 2026, assignedDays: 2 },
];

const balanceMovements = [
  { id: "BM-0001", companyCode: "DEMO-COMPANY", employeeNumber: "E-0001", category: "VACATION", year: 2026, kind: "USED", days: 5, expiresAt: null, recordedAt: "2026-10-20T12:00:00Z" },
  { id: "BM-0002", companyCode: "DEMO-COMPANY", employeeNumber: "E-0001", category: "STUDY", year: 2026, kind: "USED", days: 2, expiresAt: null, recordedAt: "2026-11-12T12:00:00Z" },
  { id: "BM-0003", companyCode: "DEMO-COMPANY", employeeNumber: "E-0001", category: "VACATION", year: 2026, kind: "EXPIRY_BUCKET", days: 4, expiresAt: "2027-02-28T23:59:59Z", recordedAt: "2026-11-20T12:00:00Z" },
];

const portalRequests = [
  { id: "PR-0001", companyCode: "DEMO-COMPANY", employeeNumber: "E-0001", category: "VACATION", startDate: "2027-01-11T00:00:00Z", endDate: "2027-01-15T00:00:00Z", submittedAt: "2026-11-28T14:30:00Z", status: "APPROVED" },
  { id: "PR-0002", companyCode: "DEMO-COMPANY", employeeNumber: "E-0001", category: "STUDY", startDate: "2026-12-15T00:00:00Z", endDate: "2026-12-15T00:00:00Z", submittedAt: "2026-11-30T09:15:00Z", status: "PENDING" },
  { id: "PR-0003", companyCode: "DEMO-COMPANY", employeeNumber: "E-0001", category: "RELOCATION", startDate: "2026-09-07T00:00:00Z", endDate: "2026-09-08T00:00:00Z", submittedAt: "2026-08-25T10:00:00Z", status: "APPROVED" },
];

const calendarEvents = [
  { id: "CE-0001", companyCode: "DEMO-COMPANY", employeeNumber: null, date: "2026-12-08T00:00:00Z", name: "Día de la Inmaculada Concepción", type: "HOLIDAY" },
  { id: "CE-0002", companyCode: "DEMO-COMPANY", employeeNumber: "E-0001", date: "2027-01-11T00:00:00Z", name: "Inicio de vacaciones aprobadas", type: "APPROVED_ABSENCE" },
  { id: "CE-0003", companyCode: "DEMO-COMPANY", employeeNumber: null, date: "2026-12-25T00:00:00Z", name: "Navidad", type: "HOLIDAY" },
];

const portalAnnouncements = [
  { id: "PA-0001", companyCode: "DEMO-COMPANY", employeeNumber: null, title: "Actualización de beneficios", summary: "Consulta los beneficios disponibles para este año.", publishedAt: "2026-11-29T12:00:00Z" },
  { id: "PA-0002", companyCode: "DEMO-COMPANY", employeeNumber: null, title: "Calendario de diciembre", summary: "Ya puedes consultar los próximos feriados.", publishedAt: "2026-11-20T12:00:00Z" },
  { id: "PA-0003", companyCode: "DEMO-COMPANY", employeeNumber: "E-0001", title: "Información para tu equipo", summary: "Revisa las novedades de tu equipo.", publishedAt: "2026-11-12T12:00:00Z" },
];

exports.seed = async (db) => {
  const batch = db.batch();

  for (const { id, ...data } of benefitPolicies) {
    batch.set(db.collection("benefitPolicies").doc(id), { ...data, createdAt: FieldValue.serverTimestamp() });
  }
  for (const { id, expiresAt, recordedAt, ...data } of balanceMovements) {
    batch.set(db.collection("balanceMovements").doc(id), {
      ...data,
      expiresAt: expiresAt === null ? null : at(expiresAt),
      recordedAt: at(recordedAt),
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  for (const { id, startDate, endDate, submittedAt, ...data } of portalRequests) {
    batch.set(db.collection("portalRequests").doc(id), {
      ...data,
      startDate: at(startDate),
      endDate: at(endDate),
      submittedAt: at(submittedAt),
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  for (const { id, date, ...data } of calendarEvents) {
    batch.set(db.collection("calendarEvents").doc(id), {
      ...data,
      date: at(date),
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  for (const { id, publishedAt, ...data } of portalAnnouncements) {
    batch.set(db.collection("portalAnnouncements").doc(id), {
      ...data,
      publishedAt: at(publishedAt),
      createdAt: FieldValue.serverTimestamp(),
    });
  }

  await batch.commit();
};
