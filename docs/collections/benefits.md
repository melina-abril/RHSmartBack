# Módulo: beneficios y saldos

## benefitPolicies

Políticas de beneficios de una empresa. Id del documento: código de política, por ejemplo `BP-VAC-2026`.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| companyId | string → companies | sí | Empresa a la que se aplica la política |
| name | string | sí | Nombre visible del beneficio |
| unit | string | sí | `DAYS` o `MONEY`; los importes de `MONEY` se expresan en ARS |
| defaultAmount | number | sí | Cantidad o importe previsto por la política |
| validFrom | timestamp | sí | Inicio de vigencia |
| expiresAt | timestamp \| null | no | Fin de vigencia; null si no se estableció vencimiento |
| active | boolean | sí | Si la política está habilitada |
| createdAt | timestamp | sí | Alta del documento |

## benefitAssignments

Beneficios asignados a un legajo. Id del documento: código estable de asignación, por ejemplo `BA-VAC-E0001-2026`.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| policyId | string → benefitPolicies | sí | Política que define el beneficio y su empresa |
| employeeId | string → employees | sí | Legajo al que se asignó; la consulta usa el de la sesión |
| assignedAmount | number | sí | Días o importe asignado, en la unidad de la política |
| expiresAt | timestamp \| null | no | Vencimiento aplicable a esta asignación |
| createdAt | timestamp | sí | Alta del documento |

## benefitMovements

Consumos aprobados por RH. Una solicitud pendiente o rechazada no genera un movimiento ni descuenta saldo. Id del documento: código estable, por ejemplo `BM-VAC-0001`.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| assignmentId | string → benefitAssignments | sí | Beneficio cuyo saldo cambia |
| type | string | sí | `CONSUMPTION`; representa un consumo aprobado |
| amount | number | sí | Días o importe consumido, positivo y en la unidad de la asignación |
| approvedAt | timestamp | sí | Fecha de aprobación por RH |
| createdAt | timestamp | sí | Alta del documento |

El saldo utilizado es la suma de los movimientos de consumo de la asignación; el disponible es `assignedAmount` menos esa suma. La fecha de referencia de una consulta es la fecha en que el backend calcula los saldos, no un valor guardado en estos documentos. Una asignación se presenta solo si su política corresponde a la empresa vinculada al legajo de la sesión.

Índices compuestos necesarios para consultas filtradas y ordenadas: `benefitPolicies`: `companyId` + `validFrom` desc; `benefitAssignments`: `employeeId` + `createdAt` desc; `benefitMovements`: `assignmentId` + `approvedAt` desc.
