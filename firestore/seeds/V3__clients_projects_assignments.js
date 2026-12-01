/**
 * Clientes, países, proyectos, referentes y asignaciones.
 * Depende de los scripts anteriores: employees y users deben contener al menos
 * un colaborador y una cuenta administradora, respectivamente.
 */
const { FieldValue, Timestamp } = require("firebase-admin/firestore");

const at = (value) => Timestamp.fromDate(new Date(value));

const clients = [
  { id: "CL-0001", name: "Nexo Digital", active: true },
  { id: "CL-0002", name: "Andes Comercio", active: true },
  { id: "CL-0003", name: "Sur Logística", active: true },
];

const clientCountries = [
  { id: "CC-0001", clientId: "CL-0001", countryCode: "AR", countryName: "Argentina", active: true },
  { id: "CC-0002", clientId: "CL-0001", countryCode: "UY", countryName: "Uruguay", active: true },
  { id: "CC-0003", clientId: "CL-0002", countryCode: "CL", countryName: "Chile", active: true },
  { id: "CC-0004", clientId: "CL-0003", countryCode: "AR", countryName: "Argentina", active: true },
];

const projects = [
  { id: "PR-0001", clientId: "CL-0001", name: "Plataforma de servicios", active: true },
  { id: "PR-0002", clientId: "CL-0002", name: "Portal comercial", active: true },
  { id: "PR-0003", clientId: "CL-0003", name: "Integración de depósitos", active: false },
];

const projectCountries = [
  { id: "PC-0001", projectId: "PR-0001", clientCountryId: "CC-0001" },
  { id: "PC-0002", projectId: "PR-0001", clientCountryId: "CC-0002" },
  { id: "PC-0003", projectId: "PR-0002", clientCountryId: "CC-0003" },
  { id: "PC-0004", projectId: "PR-0003", clientCountryId: "CC-0004" },
];

const projectContacts = [
  { id: "CT-0001", projectId: "PR-0001", name: "Referente Nexo", email: "referente.nexo@example.com", active: true },
  { id: "CT-0002", projectId: "PR-0002", name: "Referente Andes", email: "referente.andes@example.com", active: true },
  { id: "CT-0003", projectId: "PR-0003", name: "Referente Sur", email: "referente.sur@example.com", active: false },
];

const assignments = [
  { id: "AS-0001", clientId: "CL-0001", clientCountryId: "CC-0001", projectId: "PR-0001", projectCountryId: "PC-0001", projectContactId: "CT-0001", clientName: "Nexo Digital", countryName: "Argentina", projectName: "Plataforma de servicios", projectContactName: "Referente Nexo", role: "Desarrollador backend", startDate: "2026-10-01T00:00:00Z", endDate: null, status: "ACTIVE", updatedAt: "2026-10-01T12:00:00Z" },
  { id: "AS-0002", clientId: "CL-0002", clientCountryId: "CC-0003", projectId: "PR-0002", projectCountryId: "PC-0003", projectContactId: "CT-0002", clientName: "Andes Comercio", countryName: "Chile", projectName: "Portal comercial", projectContactName: "Referente Andes", role: "Analista funcional", startDate: "2026-11-03T00:00:00Z", endDate: null, status: "ACTIVE", updatedAt: "2026-11-03T12:00:00Z" },
  { id: "AS-0003", clientId: "CL-0003", clientCountryId: "CC-0004", projectId: "PR-0003", projectCountryId: "PC-0004", projectContactId: "CT-0003", clientName: "Sur Logística", countryName: "Argentina", projectName: "Integración de depósitos", projectContactName: "Referente Sur", role: "Coordinador técnico", startDate: "2026-09-01T00:00:00Z", endDate: "2026-11-20T00:00:00Z", status: "FINISHED", updatedAt: "2026-11-20T15:00:00Z" },
];

const snapshot = (assignment, role, endDate, status) => ({
  clientId: assignment.clientId,
  clientCountryId: assignment.clientCountryId,
  projectId: assignment.projectId,
  projectCountryId: assignment.projectCountryId,
  projectContactId: assignment.projectContactId,
  clientName: assignment.clientName,
  countryName: assignment.countryName,
  projectName: assignment.projectName,
  projectContactName: assignment.projectContactName,
  role,
  startDate: at(assignment.startDate),
  endDate: endDate === null ? null : at(endDate),
  status,
});

exports.seed = async (db) => {
  const employeeResult = await db.collection("employees").limit(1).get();
  const usersResult = await db.collection("users").limit(50).get();
  const administrator = usersResult.docs.find((doc) => ["ADMIN", "ADMIN_RRHH"].includes(doc.data().role) && doc.data().active === true);
  if (employeeResult.empty || !administrator) {
    throw new Error("Se necesita un colaborador y un administrador activos de los scripts anteriores para cargar asignaciones.");
  }
  const employeeId = employeeResult.docs[0].id;
  const actorId = administrator.id;
  const batch = db.batch();

  for (const [collection, documents] of [
    ["clients", clients],
    ["clientCountries", clientCountries],
    ["projects", projects],
    ["projectCountries", projectCountries],
    ["projectContacts", projectContacts],
  ]) {
    for (const { id, ...data } of documents) {
      batch.set(db.collection(collection).doc(id), { ...data, createdAt: FieldValue.serverTimestamp() });
    }
  }

  for (const { id, startDate, endDate, updatedAt, ...data } of assignments) {
    batch.set(db.collection("assignments").doc(id), {
      ...data,
      employeeId,
      startDate: at(startDate),
      endDate: endDate === null ? null : at(endDate),
      createdById: actorId,
      updatedById: actorId,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: at(updatedAt),
    });
  }

  const [first, second, third] = assignments;
  const events = [
    { id: "AC-0001", assignmentId: first.id, action: "CREATED", occurredAt: "2026-10-01T12:00:00Z", before: null, after: snapshot(first, first.role, null, "ACTIVE") },
    { id: "AC-0002", assignmentId: second.id, action: "CREATED", occurredAt: "2026-11-03T12:00:00Z", before: null, after: snapshot(second, second.role, null, "ACTIVE") },
    { id: "AC-0003", assignmentId: third.id, action: "CREATED", occurredAt: "2026-09-01T12:00:00Z", before: null, after: snapshot(third, "Desarrollador", null, "ACTIVE") },
    { id: "AC-0004", assignmentId: third.id, action: "UPDATED", occurredAt: "2026-10-15T14:00:00Z", before: snapshot(third, "Desarrollador", null, "ACTIVE"), after: snapshot(third, third.role, null, "ACTIVE") },
    { id: "AC-0005", assignmentId: third.id, action: "FINISHED", occurredAt: "2026-11-20T15:00:00Z", before: snapshot(third, third.role, null, "ACTIVE"), after: snapshot(third, third.role, third.endDate, "FINISHED") },
  ];
  for (const { id, occurredAt, ...data } of events) {
    batch.set(db.collection("assignmentChanges").doc(id), {
      ...data,
      employeeId,
      actorId,
      occurredAt: at(occurredAt),
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  await batch.commit();
};
