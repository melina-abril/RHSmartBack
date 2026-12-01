/**
 * Módulo employees: empresa de los legajos de ejemplo.
 * V2 creó employees sin companyId, pero V9 (contratos) y V10 (perfil técnico) lo necesitan. Asigna la empresa
 * COMP-001 (de V7, companies) a los legajos de ejemplo que no la tengan y crea los contratos que V9 salteó.
 */
const { FieldValue } = require("firebase-admin/firestore");

const COMPANY_ID = "COMP-001";
const candidates = [
  { contractId: "EC-0001", employeeId: "E-0001" },
  { contractId: "EC-0002", employeeId: "E-0002" },
  { contractId: "EC-0003", employeeId: "E-0003" },
];

exports.seed = async (db) => {
  const employees = await db.getAll(...candidates.map(({ employeeId }) => db.collection("employees").doc(employeeId)));
  const batch = db.batch();
  let writes = 0;

  for (let index = 0; index < candidates.length; index += 1) {
    const employee = employees[index];
    if (!employee.exists) continue;
    const current = employee.get("companyId");
    const companyId = typeof current === "string" && current ? current : COMPANY_ID;
    if (companyId !== current) batch.update(employee.ref, { companyId });

    const { contractId, employeeId } = candidates[index];
    batch.set(
      db.collection("employeeContracts").doc(contractId),
      {
        employeeId,
        companyId,
        fileName: null,
        mimeType: null,
        sizeBytes: null,
        uploadedAt: null,
        storagePath: null,
        createdAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    writes += 1;
  }

  if (writes > 0) await batch.commit();
};
