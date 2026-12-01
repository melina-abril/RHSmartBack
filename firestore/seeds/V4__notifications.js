/**
 * Módulo: notificaciones y recordatorios.
 * Los avisos son datos ficticios; este script no envía correos.
 */
const { FieldValue, Timestamp } = require("firebase-admin/firestore");

const at = (value) => Timestamp.fromDate(new Date(value));

const notifications = [
  {
    id: "EXP-2026-12-20-camila-example-com",
    eventKey: "BENEFIT_EXPIRY:2026-12-20:camila@example.com",
    type: "BENEFIT_EXPIRY",
    recipientEmail: "camila@example.com",
    subject: "Tus días disponibles están próximos a vencer",
    status: "SCHEDULED",
    scheduledAt: "2026-12-05T12:00:00Z",
    sentAt: null,
    error: null
  },
  {
    id: "BDAY-2026-11-18-lucia-example-com",
    eventKey: "BIRTHDAY_GREETING:2026-11-18:lucia@example.com",
    type: "BIRTHDAY_GREETING",
    recipientEmail: "lucia@example.com",
    subject: "¡Feliz cumpleaños!",
    status: "SENT",
    scheduledAt: "2026-11-18T12:00:00Z",
    sentAt: "2026-11-18T12:04:00Z",
    error: null
  },
  {
    id: "BDAY-BENEFIT-2026-11-18-rrhh-example-com",
    eventKey: "BIRTHDAY_BENEFIT_REMINDER:2026-11-18:rrhh@example.com",
    type: "BIRTHDAY_BENEFIT_REMINDER",
    recipientEmail: "rrhh@example.com",
    subject: "Gestionar el beneficio de cumpleaños de USD 50",
    status: "SENT",
    scheduledAt: "2026-11-18T12:00:00Z",
    sentAt: "2026-11-18T12:05:00Z",
    error: null
  },
  {
    id: "CLOSE-2026-11-rrhh-example-com",
    eventKey: "MONTHLY_CLOSE_SUMMARY:2026-11:rrhh@example.com",
    type: "MONTHLY_CLOSE_SUMMARY",
    recipientEmail: "rrhh@example.com",
    subject: "Resumen previo al cierre mensual",
    status: "FAILED",
    scheduledAt: "2026-11-25T12:00:00Z",
    sentAt: null,
    error: "El servicio de correo no confirmó la entrega."
  }
];

const notificationSettings = [
  {
    id: "automatic-delivery",
    generationEnabled: false,
    deliveryEnabled: false,
    updatedAt: "2026-12-01T09:00:00Z"
  }
];

exports.seed = async (db) => {
  const batch = db.batch();
  for (const { id, scheduledAt, sentAt, ...data } of notifications) {
    batch.set(db.collection("notifications").doc(id), {
      ...data,
      scheduledAt: at(scheduledAt),
      sentAt: sentAt === null ? null : at(sentAt),
      createdAt: FieldValue.serverTimestamp()
    });
  }
  for (const { id, updatedAt, ...data } of notificationSettings) {
    batch.set(db.collection("notificationSettings").doc(id), {
      ...data,
      updatedAt: at(updatedAt),
      createdAt: FieldValue.serverTimestamp()
    });
  }
  await batch.commit();
};
