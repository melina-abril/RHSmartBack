/**
 * Módulo: calendar. Feriados aplicables a una empresa.
 * Las ausencias aprobadas se consultan desde requests; no se duplican aquí.
 */
const { FieldValue, Timestamp } = require("firebase-admin/firestore");

const date = (value) => Timestamp.fromDate(new Date(`${value}T00:00:00Z`));

const holidays = [
  { id: "DEMO-2026-12-25", companyCode: "DEMO", name: "Navidad", date: "2026-12-25" },
  { id: "DEMO-2027-01-01", companyCode: "DEMO", name: "Año Nuevo", date: "2027-01-01" },
  { id: "DEMO-2027-05-01", companyCode: "DEMO", name: "Día del Trabajo", date: "2027-05-01" },
  { id: "DEMO-2027-12-25", companyCode: "DEMO", name: "Navidad", date: "2027-12-25" },
];

exports.seed = async (db) => {
  const batch = db.batch();
  for (const { id, date: holidayDate, ...data } of holidays) {
    batch.set(db.collection("holidays").doc(id), {
      ...data,
      date: date(holidayDate),
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  await batch.commit();
};
