# Módulo: employees

## employees

Un legajo único por colaborador, incluso cuando tiene varias asignaciones o está inactivo. Id del documento: legajo (`E-0001`…). Estos documentos no son cuentas de acceso.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| employeeNumber | string | sí | Legajo fijo; coincide con el id del documento |
| firstName | string | sí | Nombre |
| lastName | string | sí | Apellido |
| birthDate | timestamp | sí | Fecha de nacimiento |
| residenceCountry | string | sí | País de residencia |
| personalEmail | string | sí | Correo personal |
| corporateEmail | string \| null | no | Correo corporativo, si se asignó |
| hireDate | timestamp | sí | Fecha del ingreso registrado |
| departureDate | timestamp \| null | no | Fecha de egreso, si corresponde |
| internalCategory | string | sí | Categoría interna; ejemplos: `SENIOR`, `SEMI_SENIOR` |
| dedication | string | sí | Dedicación; ejemplos: `FULL_TIME`, `PART_TIME` |
| workMode | string | sí | Modalidad; ejemplos: `HYBRID`, `REMOTE` |
| jobRole | string | sí | Rol laboral |
| status | string | sí | `ACTIVE` o `INACTIVE` |
| deletedAt | timestamp \| null | no | Borrado lógico; el egreso no borra el legajo |
| createdAt | timestamp | sí | Alta del documento |

## employeeAssignments

Asignaciones actuales e históricas. Una persona puede tener varias; cada una conserva su propio período. Id del documento: `EA-0001`…

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| employeeId | string → employees | sí | Legajo del colaborador |
| clientName | string | sí | Nombre del cliente de la asignación |
| projectName | string | sí | Nombre del proyecto |
| referenceName | string \| null | no | Referente, si se conoce |
| startDate | timestamp | sí | Inicio de la asignación |
| endDate | timestamp \| null | no | Fin; null si sigue vigente |
| createdAt | timestamp | sí | Alta del documento |

## employeeMovements

Antecedentes laborales que permanecen disponibles después de un egreso. Id del documento: `EM-0001`…

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| employeeId | string → employees | sí | Legajo del colaborador |
| type | string | sí | `HIRE`, `TERMINATION` o `REHIRE` |
| effectiveDate | timestamp | sí | Fecha efectiva del movimiento |
| note | string | sí | Descripción breve |
| createdAt | timestamp | sí | Alta del documento |

Índices compuestos necesarios para consultas por colaborador ordenadas por fecha: `employeeAssignments.employeeId` + `startDate` descendente y `employeeMovements.employeeId` + `effectiveDate` descendente.
