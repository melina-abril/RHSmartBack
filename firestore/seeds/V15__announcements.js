/**
 * Módulo: lectura de comunicados. Colección announcements.
 * companyCode y recipientEmployeeNumbers son códigos de empresa y legajos usados para determinar destinatarios;
 * no son referencias a documentos de otras colecciones.
 */
const { FieldValue, Timestamp } = require("firebase-admin/firestore");

const at = (value) => Timestamp.fromDate(new Date(value));

const announcements = [
  {
    id: "ANN-0001",
    title: "Actualización del calendario de capacitaciones",
    publishedAt: "2026-11-25T14:00:00Z",
    issuer: "Recursos Humanos",
    recipients: "Colaboradores de Operaciones",
    text: "Ya está disponible el calendario de capacitaciones de diciembre. Consulta con Recursos Humanos las fechas y modalidades correspondientes a tu equipo.",
    companyCode: "COMP-DEMO",
    recipientEmployeeNumbers: ["E-0001", "E-0002"],
    status: "PUBLISHED",
  },
  {
    id: "ANN-0002",
    title: "Información para el cierre de noviembre",
    publishedAt: "2026-11-12T10:30:00Z",
    issuer: "Recursos Humanos",
    recipients: "Colaboradores de Operaciones",
    text: "Recuerda revisar tus solicitudes pendientes antes del cierre de noviembre. Si necesitas ayuda, comunícate con el equipo de Recursos Humanos.",
    companyCode: "COMP-DEMO",
    recipientEmployeeNumbers: ["E-0001", "E-0002"],
    status: "PUBLISHED",
  },
  {
    id: "ANN-0003",
    title: "Bienvenida al programa de formación",
    publishedAt: "2026-10-28T09:00:00Z",
    issuer: "Equipo de Formación",
    recipients: "Colaboradores de Administración",
    text: "Comienza el programa de formación para el área de Administración. Encontrarás las actividades y los materiales en los canales habituales de la empresa.",
    companyCode: "COMP-DEMO",
    recipientEmployeeNumbers: ["E-0003"],
    status: "PUBLISHED",
  },
];

exports.seed = async (db) => {
  const batch = db.batch();
  for (const { id, publishedAt, ...data } of announcements) {
    batch.set(db.collection("announcements").doc(id), {
      ...data,
      publishedAt: at(publishedAt),
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  await batch.commit();
};
