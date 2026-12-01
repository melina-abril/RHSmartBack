# Módulo: clientes, proyectos y asignaciones

Las colecciones son de primer nivel. El script requiere un documento en `employees` y una cuenta activa con rol `ADMIN` o `ADMIN_RRHH` en `users`, creados por scripts anteriores. Usa sus ids existentes como referencias. Los nombres guardados en asignaciones y cambios son copias históricas: no se sustituyen cuando cambia o se inactiva un cliente, proyecto o referente.

## clients

Clientes registrados. Id del documento: `CL-0001`…

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| name | string | sí | Nombre del cliente |
| active | boolean | sí | Disponibilidad actual |
| createdAt | timestamp | sí | Alta del documento |

## clientCountries

Países vinculados a cada cliente. Id del documento: `CC-0001`…

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| clientId | string → clients | sí | Cliente propietario |
| countryCode | string | sí | Código de país |
| countryName | string | sí | Nombre del país |
| active | boolean | sí | Disponibilidad actual |
| createdAt | timestamp | sí | Alta del documento |

## projects

Proyectos de clientes. Id del documento: `PR-0001`…

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| clientId | string → clients | sí | Cliente propietario |
| name | string | sí | Nombre del proyecto |
| active | boolean | sí | Disponibilidad actual; su inactivación no finaliza asignaciones |
| createdAt | timestamp | sí | Alta del documento |

## projectCountries

Países de un cliente en los que opera cada proyecto. Id del documento: `PC-0001`… El país vinculado debe pertenecer al cliente del proyecto.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| projectId | string → projects | sí | Proyecto |
| clientCountryId | string → clientCountries | sí | País vinculado al cliente |
| createdAt | timestamp | sí | Alta del documento |

## projectContacts

Referentes registrados por proyecto. Id del documento: `CT-0001`…

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| projectId | string → projects | sí | Proyecto del referente |
| name | string | sí | Nombre visible |
| email | string | sí | Correo ficticio de contacto |
| active | boolean | sí | Disponibilidad actual; las asignaciones históricas lo conservan |
| createdAt | timestamp | sí | Alta del documento |

## assignments

Participaciones vigentes y finalizadas. Id del documento: `AS-0001`… Para crear se exige proyecto activo, país compatible y ausencia de otra asignación `ACTIVE` del mismo legajo, proyecto y país. La fecha inicial no puede preceder al ingreso del período laboral correspondiente. La fecha final, cuando exista, no puede ser anterior a la inicial.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| employeeId | string → employees | sí | Legajo del colaborador |
| clientId | string → clients | sí | Cliente; no se cambia al editar |
| clientCountryId | string → clientCountries | sí | País elegido |
| projectId | string → projects | sí | Proyecto; no se cambia al editar |
| projectCountryId | string → projectCountries | sí | Relación proyecto-país elegida |
| projectContactId | string → projectContacts \| null | no | Referente opcional del proyecto |
| clientName | string | sí | Copia histórica del nombre del cliente |
| countryName | string | sí | Copia histórica del nombre del país |
| projectName | string | sí | Copia histórica del nombre del proyecto |
| projectContactName | string \| null | no | Copia histórica del nombre del referente |
| role | string | sí | Rol desempeñado, no vacío |
| startDate | timestamp | sí | Inicio de la participación |
| endDate | timestamp \| null | no | Finalización, si corresponde |
| status | string | sí | `ACTIVE` o `FINISHED` |
| createdById | string → users | sí | Responsable del alta |
| updatedById | string → users | sí | Responsable del último cambio |
| createdAt | timestamp | sí | Alta del documento |
| updatedAt | timestamp | sí | Último cambio |

## assignmentChanges

Antecedentes inmutables de alta, edición y finalización. Id del documento: `AC-0001`… `before` y `after` son mapas de valores históricos de la asignación: `clientId`, `clientCountryId`, `projectId`, `projectCountryId`, `projectContactId`, `clientName`, `countryName`, `projectName`, `projectContactName`, `role`, `startDate`, `endDate` y `status`. Las fechas dentro de esos mapas son timestamps o null.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| assignmentId | string → assignments | sí | Asignación afectada |
| employeeId | string → employees | sí | Legajo al que pertenece |
| action | string | sí | `CREATED`, `UPDATED` o `FINISHED` |
| actorId | string → users | sí | Responsable de la operación |
| occurredAt | timestamp | sí | Fecha y hora de la operación |
| before | map \| null | no | Valores anteriores; null en el alta |
| after | map | sí | Valores posteriores, incluidas las relaciones y copias históricas |
| createdAt | timestamp | sí | Alta del antecedente |

Índices compuestos necesarios: `assignments`: `employeeId` asc + `status` asc; `assignments`: `employeeId` asc + `projectId` asc + `clientCountryId` asc + `status` asc (detección de duplicados vigentes); `assignmentChanges`: `assignmentId` asc + `occurredAt` desc (historial de una asignación). El paso base los declara en `firestore.indexes.json`.
