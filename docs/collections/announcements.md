# Módulo: lectura de comunicados

## announcements

Comunicados publicados por Recursos Humanos. Id del documento: código fijo (`ANN-0001`, `ANN-0002`…). La consulta muestra solo los comunicados de la empresa y el legajo vinculados a la sesión, ordenados del más reciente al más antiguo.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| title | string | sí | Título del comunicado |
| publishedAt | timestamp | sí | Fecha y hora de publicación |
| issuer | string | sí | Emisor visible |
| recipients | string | sí | Descripción visible de los destinatarios |
| text | string | sí | Texto completo |
| companyCode | string | sí | Código de la empresa destinataria; coincide con el de la sesión |
| recipientEmployeeNumbers | array | sí | Legajos destinatarios; se compara con el legajo de la sesión, no con ids de documentos |
| status | string | sí | `PUBLISHED`; solo este estado se entrega al colaborador |
| createdAt | timestamp | sí | Alta del documento |

Índice compuesto: `companyCode` asc + `status` asc + `recipientEmployeeNumbers` array-contains + `publishedAt` desc. Permite consultar los comunicados publicados de una empresa destinados a un legajo, del más reciente al más antiguo.
