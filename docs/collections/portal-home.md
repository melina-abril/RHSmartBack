# Módulo: portal-home

El backend debe obtener `companyCode` y `employeeNumber` de la sesión validada, nunca de parámetros elegidos por el solicitante. Son identificadores de negocio, no referencias a documentos de Firestore. El acceso depende también de que la empresa tenga habilitado el portal; esa habilitación pertenece al módulo de acceso.

## benefitPolicies

Días asignados por empresa, categoría y año. Id del documento: código fijo de empresa, categoría y año, por ejemplo `DEMO-VACATION-2026`.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| companyCode | string | sí | Código de empresa de la sesión |
| category | string | sí | `VACATION`, `STUDY` o `RELOCATION` |
| year | number | sí | Año de la política |
| assignedDays | number | sí | Días asignados, sin sumar los movimientos `EXPIRY_BUCKET` |
| createdAt | timestamp | sí | Alta del documento |

## balanceMovements

Uso aprobado y porciones del saldo sujetas a vencimiento. Id del documento: código fijo como `BM-0001`. El saldo disponible es `assignedDays` menos los días `USED`; `EXPIRY_BUCKET` identifica una parte del saldo disponible y **no** suma días nuevamente. Para destacar días próximos a vencer, se limita esa porción al saldo disponible.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| companyCode | string | sí | Código de empresa de la sesión |
| employeeNumber | string | sí | Legajo de la sesión |
| category | string | sí | `VACATION`, `STUDY` o `RELOCATION` |
| year | number | sí | Año al que corresponde el movimiento |
| kind | string | sí | `USED` o `EXPIRY_BUCKET` |
| days | number | sí | Cantidad de días, mayor que cero |
| expiresAt | timestamp \| null | no | Vencimiento de la porción; solo para `EXPIRY_BUCKET` |
| recordedAt | timestamp | sí | Fecha del movimiento |
| createdAt | timestamp | sí | Alta del documento |

## portalRequests

Solicitudes que permiten identificar la última gestión por fecha de envío. Id del documento: código fijo como `PR-0001`.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| companyCode | string | sí | Código de empresa de la sesión |
| employeeNumber | string | sí | Legajo de la sesión |
| category | string | sí | `VACATION`, `STUDY` o `RELOCATION` |
| startDate | timestamp | sí | Inicio del período solicitado |
| endDate | timestamp | sí | Fin del período solicitado |
| submittedAt | timestamp | sí | Fecha de envío; determina la última solicitud |
| status | string | sí | `PENDING`, `APPROVED` o `REJECTED` |
| createdAt | timestamp | sí | Alta del documento |

## calendarEvents

Feriados de la empresa y ausencias aprobadas del colaborador. Id del documento: código fijo como `CE-0001`. Un `employeeNumber` nulo indica un feriado aplicable a la empresa; las ausencias se identifican con el legajo de la sesión.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| companyCode | string | sí | Código de empresa de la sesión |
| employeeNumber | string \| null | no | Legajo destinatario, o null para feriados de la empresa |
| date | timestamp | sí | Fecha del evento |
| name | string | sí | Nombre visible del evento |
| type | string | sí | `HOLIDAY` o `APPROVED_ABSENCE` |
| createdAt | timestamp | sí | Alta del documento |

## portalAnnouncements

Comunicados publicados, generales o dirigidos a un colaborador. Id del documento: código fijo como `PA-0001`. Un `employeeNumber` nulo indica un comunicado para toda la empresa.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| companyCode | string | sí | Código de empresa de la sesión |
| employeeNumber | string \| null | no | Legajo destinatario, o null para toda la empresa |
| title | string | sí | Título del comunicado |
| summary | string | sí | Texto de presentación |
| publishedAt | timestamp | sí | Fecha de publicación; determina el último comunicado |
| createdAt | timestamp | sí | Alta del documento |

Índices compuestos necesarios para las consultas del resumen:

- `portalRequests`: `companyCode` asc + `employeeNumber` asc + `submittedAt` desc.
- `calendarEvents`: `companyCode` asc + `date` asc.
- `portalAnnouncements`: `companyCode` asc + `publishedAt` desc.
