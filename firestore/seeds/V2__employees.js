/**
 * Módulo employees: legajos, asignaciones y movimientos laborales.
 * Los colaboradores no tienen cuentas de acceso en users.
 */
const { FieldValue, Timestamp } = require("firebase-admin/firestore");

const date = (value) => Timestamp.fromDate(new Date(`${value}T00:00:00Z`));

const employees = [
  {
    id: "E-0001",
    firstName: "Ana",
    lastName: "Torres",
    birthDate: "1991-04-12",
    residenceCountry: "Argentina",
    personalEmail: "ana.torres@example.com",
    corporateEmail: "ana.torres@techforb.example.com",
    hireDate: "2022-03-01",
    departureDate: null,
    internalCategory: "SENIOR",
    dedication: "FULL_TIME",
    workMode: "HYBRID",
    jobRole: "Desarrolladora de software",
    status: "ACTIVE"
  },
  {
    id: "E-0002",
    firstName: "Bruno",
    lastName: "Pérez",
    birthDate: "1995-09-23",
    residenceCountry: "Argentina",
    personalEmail: "bruno.perez@example.com",
    corporateEmail: "bruno.perez@techforb.example.com",
    hireDate: "2024-02-05",
    departureDate: null,
    internalCategory: "SEMI_SENIOR",
    dedication: "FULL_TIME",
    workMode: "REMOTE",
    jobRole: "Analista funcional",
    status: "ACTIVE"
  },
  {
    id: "E-0003",
    firstName: "Clara",
    lastName: "Ríos",
    birthDate: "1988-07-08",
    residenceCountry: "Uruguay",
    personalEmail: "clara.rios@example.com",
    corporateEmail: null,
    hireDate: "2021-06-14",
    departureDate: "2025-12-31",
    internalCategory: "SENIOR",
    dedication: "PART_TIME",
    workMode: "REMOTE",
    jobRole: "Diseñadora UX",
    status: "INACTIVE"
  }
];

const employeeAssignments = [
  { id: "EA-0001", employeeId: "E-0001", clientName: "Cliente Norte", projectName: "Portal Norte", referenceName: "Equipo de proyecto", startDate: "2022-03-01", endDate: null },
  { id: "EA-0002", employeeId: "E-0001", clientName: "Cliente Sur", projectName: "Plataforma Sur", referenceName: "Equipo de proyecto", startDate: "2024-08-01", endDate: null },
  { id: "EA-0003", employeeId: "E-0002", clientName: "Cliente Norte", projectName: "Portal Norte", referenceName: null, startDate: "2024-02-05", endDate: null },
  { id: "EA-0004", employeeId: "E-0003", clientName: "Cliente Oeste", projectName: "Experiencia Oeste", referenceName: null, startDate: "2021-06-14", endDate: "2025-12-31" }
];

const employeeMovements = [
  { id: "EM-0001", employeeId: "E-0001", type: "HIRE", effectiveDate: "2022-03-01", note: "Ingreso inicial" },
  { id: "EM-0002", employeeId: "E-0002", type: "HIRE", effectiveDate: "2024-02-05", note: "Ingreso inicial" },
  { id: "EM-0003", employeeId: "E-0003", type: "TERMINATION", effectiveDate: "2025-12-31", note: "Egreso registrado" }
];

exports.seed = async (db) => {
  const batch = db.batch();
  for (const { id, birthDate, hireDate, departureDate, ...data } of employees) {
    batch.set(db.collection("employees").doc(id), {
      ...data,
      employeeNumber: id,
      birthDate: date(birthDate),
      hireDate: date(hireDate),
      departureDate: departureDate === null ? null : date(departureDate),
      deletedAt: null,
      createdAt: FieldValue.serverTimestamp()
    });
  }
  for (const { id, startDate, endDate, ...data } of employeeAssignments) {
    batch.set(db.collection("employeeAssignments").doc(id), {
      ...data,
      startDate: date(startDate),
      endDate: endDate === null ? null : date(endDate),
      createdAt: FieldValue.serverTimestamp()
    });
  }
  for (const { id, effectiveDate, ...data } of employeeMovements) {
    batch.set(db.collection("employeeMovements").doc(id), {
      ...data,
      effectiveDate: date(effectiveDate),
      createdAt: FieldValue.serverTimestamp()
    });
  }
  await batch.commit();
};
