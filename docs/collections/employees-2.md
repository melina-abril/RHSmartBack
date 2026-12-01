# Módulo: datos y contrato del colaborador

## employeeContracts

Metadatos del contrato asociado a un legajo. Id fijo del documento: `EC-0001`, `EC-0002`… Los ejemplos solo se cargan cuando el legajo correspondiente ya existe en `employees` y tiene `companyId`. No incluyen archivos: mientras `storagePath` sea `null`, no hay contrato disponible para abrir o descargar. El archivo debe incorporarse por separado y su acceso debe comprobar tanto la empresa como el legajo de la sesión.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| employeeId | string → employees | sí | Legajo al que pertenece el contrato |
| companyId | string | sí | Empresa del legajo, copiada de `employees.companyId` para verificar el acceso |
| fileName | string \| null | no | Nombre del archivo incorporado |
| mimeType | string \| null | no | Tipo del archivo |
| sizeBytes | number \| null | no | Tamaño en bytes |
| uploadedAt | timestamp \| null | no | Fecha de incorporación del archivo |
| storagePath | string \| null | no | Ubicación del archivo; `null` indica que no está disponible |
| createdAt | timestamp | sí | Alta del documento |

Índices compuestos: ninguno. La consulta por `employeeId` utiliza un índice de un solo campo.
