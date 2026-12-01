# Módulo: horas extras

## overtimeRecords

Previsiones y horas trabajadas de cada colaborador. Id del documento: código fijo (`OT-0001`…). Al completar una previsión se actualiza el mismo documento con el horario real, la duración calculada, el tipo `WORKED` y el estado `PENDING`.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| companyId | string | sí | Identificador de la empresa vinculada a la sesión; se usa para delimitar el acceso |
| employeeId | string | sí | Identificador del legajo vinculado a la sesión; se usa para delimitar el acceso |
| date | timestamp | sí | Fecha válida del registro |
| startTime | string | sí | Hora de inicio en formato `HH:mm` |
| endTime | string | sí | Hora de fin en formato `HH:mm`, posterior al inicio en la misma fecha |
| durationHours | number | sí | Diferencia calculada entre ambos horarios, expresada en horas |
| type | string | sí | `PLANNED` o `WORKED` |
| status | string | sí | `PLANNED`, `PENDING`, `APPROVED` o `REJECTED`; solo `WORKED` puede tener los últimos tres estados |
| reason | string | sí | Motivo de la carga, no vacío |
| requestedBy | string | sí | Persona que solicita las horas, no vacía |
| rejectionReason | string \| null | no | Explicación de RH cuando el estado es `REJECTED`; `null` en los demás casos |
| createdAt | timestamp | sí | Alta del documento |
| updatedAt | timestamp | sí | Última actualización |

Los identificadores de empresa y legajo son claves de ámbito proporcionadas por la sesión; esta carga no crea documentos de empresas ni de colaboradores. Para consultar o modificar, el backend debe verificar **ambos** identificadores contra la sesión. Los tres totales se calculan a partir de `durationHours`: `APPROVED` para compensación, `PENDING` para revisión y `PLANNED` para previsiones. Un rechazo no suma horas a ningún total.

Índice compuesto: `companyId` asc + `employeeId` asc + `date` desc (registros de un legajo en una empresa, del más reciente al más antiguo). El paso base lo declara en `firestore.indexes.json`.
