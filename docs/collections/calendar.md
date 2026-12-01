# Módulo: calendar

## holidays

Feriados aplicables a una empresa. Id del documento: código de empresa y fecha (`DEMO-2026-12-25`). `DEMO` es un código ficticio de ejemplo; la consulta debe usar el código de empresa vinculado a la sesión. Las ausencias aprobadas pertenecen al módulo requests y no se duplican en esta colección.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| companyCode | string | sí | Código de la empresa a la que se aplica el feriado |
| name | string | sí | Nombre breve del feriado |
| date | timestamp | sí | Fecha del feriado |
| createdAt | timestamp | sí | Alta del documento |

Índices: `companyCode` + `date` asc (feriados de una empresa en el intervalo del mes consultado).
