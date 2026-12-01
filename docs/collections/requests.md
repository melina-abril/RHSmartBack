# Módulo: requests

## requests

Solicitudes del colaborador y sus resoluciones. Id del documento: número fijo de solicitud (`REQ-0001`…). `companyId` y `employeeId` identifican la empresa y el legajo asociados a la sesión; son claves de consulta, no referencias a documentos creados por este script. El acceso a solicitudes de otros legajos debe impedirse en el backend.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| companyId | string | sí | Identificador de empresa vinculado a la sesión |
| employeeId | string | sí | Identificador de legajo vinculado a la sesión |
| requestNumber | string | sí | Número de solicitud, igual al id del documento |
| type | string | sí | `VACATION` o `PERSONAL_LEAVE` |
| submittedAt | timestamp | sí | Fecha de presentación |
| startDate | timestamp | sí | Inicio del período solicitado |
| endDate | timestamp | sí | Fin del período solicitado, igual o posterior a `startDate` |
| status | string | sí | `PENDING`, `APPROVED` o `REJECTED` |
| reason | string | sí | Motivo indicado al presentar la solicitud |
| resolvedAt | timestamp \| null | no | Fecha de resolución; null mientras esté pendiente |
| resolutionResult | string \| null | no | Resultado comunicado por RH; null mientras esté pendiente |
| rejectionReason | string \| null | no | Motivo del rechazo, cuando RH lo registra |
| createdAt | timestamp | sí | Alta del documento |

Las ausencias del calendario se obtienen de las solicitudes con `status` igual a `APPROVED` y su período solicitado.

Índices compuestos necesarios para las consultas del módulo: `companyId` asc + `employeeId` asc + `submittedAt` desc (solicitudes del legajo); `companyId` asc + `employeeId` asc + `status` asc + `startDate` asc (ausencias aprobadas del calendario).
