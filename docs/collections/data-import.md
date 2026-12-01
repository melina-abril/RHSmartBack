# Módulo: importación masiva de datos

## importJobs

Trabajos de importación y sus correspondencias de columnas. Id del documento: `IMP-0001`…

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| category | string | sí | `EMPLOYEES`, `CLIENTS` o `REMUNERATIONS` en los datos de ejemplo; la importación también admite proyectos y asignaciones |
| source | string | sí | `OWN_FILE` o `TEMPLATE` |
| fileName | string | sí | Nombre del archivo cargado |
| operatorEmail | string | sí | Correo del responsable, conservado como dato histórico; no es una referencia a `users` |
| scope | string | sí | Alcance registrado: `COMPANY` en los datos de ejemplo; la API debe verificar los permisos antes de importar |
| status | string | sí | `PREVIEW`, `PARTIAL` o `COMPLETED` en los datos de ejemplo |
| columnMapping | map | sí | Nombres de columnas del archivo asociados a campos del sistema |
| totals | map | sí | Cantidades `imported`, `updated`, `skipped` y `needsCorrection` |
| processedAt | timestamp \| null | no | Fecha de ejecución; null mientras solo existe una vista previa |
| createdAt | timestamp | sí | Alta del trabajo |

## importRecords

Decisiones, diferencias, problemas y resultados de filas de un trabajo. Id del documento: código del trabajo y número de fila, por ejemplo `IMP-0001-R002`.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| importJobId | string → importJobs | sí | Trabajo al que pertenece la fila |
| rowNumber | number | sí | Número de fila del archivo |
| sourceKey | string | sí | Identificador leído del archivo; no es una referencia a otra colección |
| decision | string \| null | no | `IMPORT`, `UPDATE`, `SKIP` o null si todavía no se eligió una acción |
| result | string | sí | `IMPORTED`, `UPDATED`, `SKIPPED`, `NEEDS_CORRECTION` o `PENDING` |
| issues | array | sí | Problemas detectados; cada elemento tiene `field`, `code` y `message` |
| differences | map \| null | no | Cambios revisados para una actualización; cada campo contiene `previous` e `incoming` |
| createdAt | timestamp | sí | Alta del registro |

Los trabajos y sus filas son un historial de la importación: `sourceKey` y `operatorEmail` son valores conservados del evento, no claves foráneas a entidades de otros módulos.

Índices compuestos necesarios: `importJobs`, `status` asc + `createdAt` desc para listar trabajos por estado; `importRecords`, `importJobId` asc + `rowNumber` asc para revisar las filas de un trabajo en orden.
