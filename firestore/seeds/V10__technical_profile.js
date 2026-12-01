/**
 * Módulo: formación del colaborador. Colección technicalQualifications.
 * Depende de un script anterior que haya creado employees/E-0001 con companyId.
 * Los documentos adjuntos son imágenes PNG ficticias de demostración.
 */
const { FieldValue, Timestamp } = require("firebase-admin/firestore");

const date = (value) => Timestamp.fromDate(new Date(`${value}T00:00:00Z`));
const samplePng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9rVtQAAAAASUVORK5CYII=",
  "base64"
);

const qualifications = [
  {
    id: "TQ-0001",
    type: "COURSE",
    name: "Introducción a la gestión de proyectos",
    institution: "Instituto de Formación Ejemplo",
    obtainedAt: "2025-06-15",
    documentName: "constancia-curso.png",
    documentContentType: "image/png",
    documentData: samplePng,
  },
  {
    id: "TQ-0002",
    type: "CERTIFICATION",
    name: "Certificación en análisis de datos",
    institution: "Academia Ejemplo",
    obtainedAt: "2026-03-20",
    documentName: "certificacion.png",
    documentContentType: "image/png",
    documentData: samplePng,
  },
  {
    id: "TQ-0003",
    type: "DEGREE",
    name: "Tecnicatura en administración",
    institution: "Instituto Superior Ejemplo",
    obtainedAt: "2024-12-10",
    documentName: null,
    documentContentType: null,
    documentData: null,
  },
];

exports.seed = async (db) => {
  const employee = await db.collection("employees").doc("E-0001").get();
  if (!employee.exists) {
    throw new Error("Se requiere employees/E-0001 antes de cargar la formación.");
  }
  const companyId = employee.get("companyId");
  if (typeof companyId !== "string" || !companyId) {
    throw new Error("employees/E-0001 debe tener un companyId válido.");
  }

  const batch = db.batch();
  for (const { id, obtainedAt, ...data } of qualifications) {
    batch.set(db.collection("technicalQualifications").doc(id), {
      ...data,
      companyId,
      employeeId: "E-0001",
      obtainedAt: date(obtainedAt),
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  await batch.commit();
};
