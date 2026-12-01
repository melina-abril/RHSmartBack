# Módulo: administración de usuarios, roles y permisos

Las cuentas están en la colección compartida `users`; este módulo no vuelve a crearla. El valor inicial de `users.role` identifica un rol. `roles.memberIds` permite asignar roles adicionales: los permisos de todos los roles aplicables se acumulan sin ampliar el alcance de cada permiso. La creación del primer administrador corresponde a `scripts/create-admin.js`.

## roles

Roles predeterminados y personalizados. Id del documento: código del rol (`ADMIN`, `HR`, `OPERATIONS`, `AUDITOR`). Los nombres de los tres roles predeterminados son fijos; sus permisos pueden editarse.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| name | string | sí | Nombre visible del rol |
| preset | boolean | sí | Indica si el rol es predeterminado |
| active | boolean | sí | Indica si el rol está disponible |
| memberIds | array | sí | Ids de `users` con este rol adicional; inicialmente vacío |
| createdAt | timestamp | sí | Alta del rol |
| updatedAt | timestamp | sí | Última modificación |

## rolePermissions

Acciones y alcance autorizados para un recurso dentro de un rol. Id del documento: combinación fija de rol y recurso, por ejemplo `ADMIN-EMPLOYEES`.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| roleId | string → roles | sí | Código del rol |
| resource | string | sí | `EMPLOYEES`, `IMPORT_EMPLOYEES`, `IMPORT_SALARIES`, `PROJECTS` o `REQUESTS`; la importación salarial tiene permiso independiente |
| actions | array | sí | Acciones autorizadas: `VIEW`, `CREATE`, `EDIT`, `DELETE`, `APPROVE`, `REJECT` o `EXPORT` |
| scope | string | sí | `COMPANY` (toda la empresa), `ASSIGNED` (equipos o proyectos asignados) u `OWN` (información propia) |
| createdAt | timestamp | sí | Alta de la configuración |

## roleChangeLogs

Registro de cambios de roles y permisos. Los documentos de ejemplo registran la creación inicial de los roles por el sistema; los cambios posteriores deben registrar al usuario responsable. Id del documento: código fijo, por ejemplo `RCL-0001`.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| roleId | string → roles | sí | Rol afectado |
| actorId | string → users \| null | no | Usuario responsable; `null` para la carga inicial del sistema |
| actorType | string | sí | `SYSTEM` para la carga inicial; `USER` para cambios de usuarios |
| action | string | sí | `CREATE_ROLE` en la carga inicial; los cambios posteriores pueden registrar `UPDATE_ROLE`, `ASSIGN_ROLE` o `UPDATE_PERMISSION` |
| details | map | sí | Detalles del cambio; la carga inicial indica `preset` |
| changedAt | timestamp | sí | Fecha y hora del cambio |

Índices compuestos necesarios para consultas filtradas y ordenadas: `rolePermissions` por `roleId` ascendente y `resource` ascendente; `roleChangeLogs` por `roleId` ascendente y `changedAt` descendente. Deben declararse en `firestore.indexes.json` durante el paso base.
