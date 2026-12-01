# Módulo: notificaciones y recordatorios

## notifications

Historial de un aviso por evento y destinatario. El id fijo del documento combina tipo de evento, fecha o período y destinatario (por ejemplo, `EXP-2026-12-20-camila-example-com`). El historial no determina por sí solo si los envíos automáticos están habilitados. Un aviso `SCHEDULED` está pendiente de envío; un aviso `SENT` conserva el resultado de un envío anterior aunque la configuración actual esté inactiva.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| eventKey | string | sí | Clave estable del evento y destinatario para evitar duplicados |
| type | string | sí | `BENEFIT_EXPIRY`, `BIRTHDAY_GREETING`, `BIRTHDAY_BENEFIT_REMINDER` o `MONTHLY_CLOSE_SUMMARY` |
| recipientEmail | string | sí | Destinatario ficticio del aviso |
| subject | string | sí | Asunto del aviso |
| status | string | sí | `SCHEDULED`, `SENT` o `FAILED` |
| scheduledAt | timestamp | sí | Fecha prevista del aviso; las cantidades de avisos generados incluyen los programados |
| sentAt | timestamp \| null | no | Fecha de envío confirmado; null si no se confirmó |
| error | string \| null | no | Motivo del fallo de envío, si corresponde |
| createdAt | timestamp | sí | Alta del documento |

## notificationSettings

Configuración consultable de la generación y el envío automáticos. Id del documento: `automatic-delivery`. Solo se considera activo el indicador si ambos campos están confirmados como `true`; la ausencia del documento o un error de lectura no equivalen a estado activo. Consultarlo no modifica avisos ni configuración.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| generationEnabled | boolean | sí | Si está habilitada la generación automática |
| deliveryEnabled | boolean | sí | Si está habilitado el envío automático |
| updatedAt | timestamp | sí | Última actualización de la configuración |
| createdAt | timestamp | sí | Alta del documento |

La API debe limitar la consulta a la cuenta administradora autorizada de Recursos Humanos. No se cargan referencias a usuarios ni colaboradores porque sus colecciones aún no forman parte de este contrato.

Índices compuestos: `notifications`, `status` asc + `scheduledAt` desc (historial filtrado por estado); `notifications`, `type` asc + `scheduledAt` desc (historial filtrado por tipo). Deben declararse en `firestore.indexes.json` durante el paso base.
