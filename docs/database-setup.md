# Base de datos de RH Smart · API

Esta guía está en `docs/` porque el repositorio compartido ya tiene un `README.md` del backend. La base utiliza Cloud Firestore; no requiere migraciones SQL. Las reglas impiden el acceso directo de clientes: el backend utiliza el SDK de administración.

## Requisitos y configuración

- Node.js 24 o superior.
- Instala las dependencias con `npm install`.
- Para el emulador, utiliza `FIREBASE_PROJECT_ID=demo-app` y `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085`. Son las mismas variables que utiliza el backend; configúralas en su entorno existente. El backend atiende en el puerto 8080 y expone sus endpoints bajo `/api`.
- Para un proyecto real, configura `FIREBASE_PROJECT_ID` y `GOOGLE_APPLICATION_CREDENTIALS` fuera del repositorio. No guardes credenciales en Git.

## Emulador y datos de ejemplo

En una terminal, ejecuta `npm run emulator`. Firestore estará disponible en `127.0.0.1:8085` y el panel del emulador en el puerto `4005`.

En otra terminal, ejecuta `npm run seed:emulator`. También puedes usar `npm run test:seeds` para iniciar el emulador, aplicar los scripts y detenerlo. El runner procesa `firestore/seeds` por versión y registra cada script aplicado en `_seedHistory`; no modifiques scripts que ya se hayan aplicado. `npm run check` comprueba los scripts sin cargarlos.

Para crear el primer administrador en el emulador, después de cargar los datos, ejecuta `npm run create-admin:emulator -- --email=admin@example.com --name="Administrador" --role=<codigo_del_rol_administrador>`. Sustituye el código por el definido en `docs/collections/administration.md`. Proporciona `ADMIN_PASSWORD` en el entorno o deja que el comando genere una contraseña y la muestre una sola vez. Para restablecerla, consulta la opción `--reset` del comando. No se carga ninguna contraseña mediante los scripts de ejemplo.

## Orden de carga y colecciones

| Versión | Módulo | Colecciones declaradas por el módulo |
|---|---|---|
| V2 | employees | `employees`, `employeeAssignments`, `employeeMovements` |
| V3 | clients-projects-assignments | `employees`, `users`, `assignments`, `assignmentChanges` |
| V4 | notifications | `notifications`, `notificationSettings` |
| V5 | administration | `roles`, `rolePermissions`, `roleChangeLogs` |
| V6 | data-import | `importJobs`, `importRecords` |
| V7 | portal-access | `companies`, `portalAccounts` |
| V8 | portal-home | `benefitPolicies`, `balanceMovements`, `portalRequests`, `calendarEvents`, `portalAnnouncements` |
| V9 | employees-2 | `employees`, `employeeContracts` |

El módulo `dashboard` no tiene colecciones propias. Las colecciones repetidas en la tabla son las declaradas por cada módulo, no colecciones distintas. Consulta los archivos de `docs/collections/` para conocer los campos de los documentos.

## Proyecto real

Con las credenciales y el proyecto configurados, ejecuta `npm run seed` y después `npm run create-admin -- --email=admin@example.com --name="Administrador" --role=<codigo_del_rol_administrador>`. Despliega reglas e índices mediante `npm run deploy:firestore`. El backend debe usar el mismo `FIREBASE_PROJECT_ID`; en desarrollo, debe apuntar al mismo emulador mediante `FIRESTORE_EMULATOR_HOST`. El origen permitido para los frontends se configura en el backend con `FRONT_URL`, no en las reglas de Firestore.

`firestore.indexes.json` no declara índices compuestos todavía: añádelos cuando una consulta implementada filtre por un campo y ordene por otro.
