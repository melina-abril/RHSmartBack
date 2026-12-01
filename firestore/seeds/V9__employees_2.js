/**
 * Módulo: datos y contrato del colaborador.
 * Depende de una versión anterior que haya creado employees. No modifica sus documentos.
 * Los registros de ejemplo no apuntan a archivos: un contrato solo estará disponible
 * cuando RH incorpore el archivo y complete sus metadatos.
 */
const { FieldValue } = require("firebase-admin/firestore");

const candidates = [
  { id: "EC-0001", employeeId: "E-0001" },
  { id: "EC-0002", employeeId: "E-0002" },
  { id: "EC-0003", employeeId: "E-0003" },
];

exports.seed = async (db) => {
  const employeeRefs = candidates.map(({ employeeId }) => db.collection("employees").doc(employeeId));
  const employees = await db.getAll(...employeeRefs);
  const batch = db.batch();
  let writes = 0;

  for (let index = 0; index < candidates.length; index += 1) {
    const employee = employees[index];
    const companyId = employee.data()?.companyId;
    if (!employee.exists || typeof companyId !== "string" || !companyId) continue;

    const { id, employeeId } = candidates[index];
    batch.set(db.collection("employeeContracts").doc(id), {
      employeeId,
      companyId,
      fileName: null,
      mimeType: null,
      sizeBytes: null,
      uploadedAt: null,
      storagePath: null,
      createdAt: FieldValue.serverTimestamp(),
    });
    writes += 1;
  }

  if (writes > 0) await batch.commit();
};
