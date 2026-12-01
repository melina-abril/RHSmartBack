# Base de datos de RH Smart · API

Cloud Firestore es la base compartida por la API. Este archivo está en `docs/README.md` porque el `README.md` de la raíz pertenece a la capa backend y no se modifica aquí.

## Requisitos y arranque local

Se necesita Node.js 24 o superior. Para iniciar el emulador de Firestore en `127.0.0.1:8085`, con su panel en el puerto `4005`:

```sh
npm install
npm run emulator
```

En otra terminal, carga los scripts disponibles en orden de versión:

```sh
npm run seed:emulator
```

El runner `scripts/seed.js` registra cada script aplicado en `_seedHistory`. Para comprobar los scripts sin aplicarlos, usa `npm run check`. Los scripts ya aplicados no se modifican; los cambios de datos se incorporan con una versión nueva.

## Scripts y colecciones

| Script | Módulo | Colecciones declaradas |
|---|---|---|
| `V2__employees.js` | employees | `employees`, `employeeAssignments`, `employeeMovements` |
| `V3__clients_projects_assignments.js` | clients-projects-assignments | `employees`, `users`, `assignments`, `assignmentChanges` |
| `V4__notifications.js` | notifications | `notifications`, `notificationSettings` |
| `V5__administration.js` | administration | `roles`, `rolePermissions`, `roleChangeLogs` |
| `V6__data_import.js` | data-import | `importJobs`, `importRecords` |
| `V7__portal_access.js` | portal-access | `companies`, `portalAccounts` |
| `V8__portal_home.js` | portal-home | `benefitPolicies`, `balanceMovements`, `portalRequests`, `calendarEvents`, `portalAnnouncements` |
| `V9__employees_2.js` | employees-2 | `employees`, `employeeContracts` |
| `V10__technical_profile.js` | technical-profile | `employees`, `technicalQualifications` |
| `V11__benefits.js` | benefits | `benefitPolicies`, `benefitAssignments`, `benefitMovements` |
| `V12__requests.js` | requests | `requests` |
| `V13__overtime.js` | overtime | `overtimeRecords` |
| `V14__calendar.js` | calendar | `holidays` |
| `V15__announcements.js` | announcements | `announcements` |

El módulo `dashboard` no tiene colecciones propias ni script de carga. Una colección puede figurar en más de un módulo cuando ambos la utilizan; consulta `docs/collections/` para conocer los campos que escribe cada script. No se han declarado colecciones compartidas en el core de esta generación.

## Conexión con el backend

El backend escucha en el puerto `8080`, bajo `/api`, y se conecta a Firestore mediante `FIREBASE_PROJECT_ID` y `FIRESTORE_EMULATOR_HOST`. Para el entorno local, configura `FIREBASE_PROJECT_ID=demo-app` y `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085` en el entorno del backend; su `.env.example` pertenece a esa capa. La API usa el SDK de administración, por lo que las reglas de acceso directo a Firestore permanecen cerradas.

## Administrador inicial y despliegue

Para crear el administrador inicial, ejecuta el script fijo `npm run create-admin -- --email=admin@example.com --name="Administrador" --role=<codigo-del-rol-administrador>` con el código de rol que acepte el backend. Usa `npm run create-admin:emulator -- --email=admin@example.com --name="Administrador" --role=<codigo-del-rol-administrador>` para el emulador. Define `ADMIN_PASSWORD` en el entorno o deja que el script genere una contraseña y la muestre una sola vez. Para restablecerla, utiliza la opción `--reset`. No guardes contraseñas en los scripts de carga.

Para un proyecto real, configura `GOOGLE_APPLICATION_CREDENTIALS` y `FIREBASE_PROJECT_ID` con valores propios, comprueba que Firebase CLI apunte al proyecto correcto y ejecuta `npm run seed`. Despliega las reglas e índices con `npm run deploy:firestore`. El archivo `.firebaserc` fijo apunta por defecto a `demo-app`: no despliegues con ese proyecto de ejemplo. Actualmente `firestore.indexes.json` no declara índices compuestos porque no se han proporcionado consultas que los requieran.
