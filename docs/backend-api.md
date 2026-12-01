# RH Smart · API — backend

El archivo `README.md` de la raíz pertenece a la capa Firestore y no se modifica aquí. Esta guía describe la API Express.

## Requisitos y arranque

Se necesitan Node.js 24 o posterior, npm y la base Firestore de este repositorio. Sigue `README.md` y `docs/database-setup.md` para levantar el emulador y cargar los datos de la base antes de iniciar la API.

```sh
npm install
npm run dev
```

Para ejecutar la versión compilada:

```sh
npm run build && npm start
```

La API escucha en el puerto **8080** por defecto; `PORT` permite cambiarlo. `FIREBASE_PROJECT_ID` identifica el proyecto Firestore y `FIRESTORE_EMULATOR_HOST` dirige la conexión al emulador; para la configuración local de la base usa `demo-app` y `127.0.0.1:8085`, respectivamente. `GCLOUD_PROJECT` también debe identificar el mismo proyecto al usar el emulador. Configura estas variables según `src/config/env.ts` y `src/config/database.ts`. Configura el origen del frontend permitido por CORS mediante la variable que lee `src/config/env.ts`; la API acepta credenciales en las solicitudes de ese origen. En producción establece `NODE_ENV=production` y un `JWT_SECRET` aleatorio de al menos 32 caracteres. No guardes secretos ni credenciales de servicio en el repositorio.

La base se conecta mediante `firebase-admin`: el backend no crea colecciones ni carga datos. Consulta el README de la base para crear el primer usuario; esta guía no presupone cuentas precargadas. `GET /api/health`, `POST /api/auth/login` y `POST /api/auth/logout` son públicos. `GET /api/auth/me` y los servicios siguientes requieren sesión, salvo que la configuración de acceso del módulo indique otra cosa. El inicio de sesión utiliza una cookie HttpOnly; los clientes deben enviar credenciales en sus solicitudes.

## Servicios por módulo

Todos los paths siguientes incluyen el prefijo `/api`.

- **Horas extras:** `GET /overtime-records`, `GET /overtime-records/:id`, `POST /overtime-records`, `POST /overtime-records/:id/complete`.
- **Calendario personal:** `GET /calendar-events`.
- **Comunicados:** `GET /announcements`, `GET /announcements/:id`.
- **Inicio del colaborador:** `GET /portal-home/summary`.
- **Datos y contrato del colaborador:** `GET /employees-2/profile`, `GET /employees-2/contract/file`.
- **Formación del colaborador:** `GET /technical-qualifications`, `POST /technical-qualifications`, `GET /technical-qualifications/:id/document`.
- **Beneficios y saldos:** `GET /benefits`.
- **Solicitudes:** `GET /requests`, `GET /requests/form-access`, `GET /requests/:id`.
- **Clientes, proyectos y asignaciones:** `GET /clients-projects-assignments/clients`, `GET /clients-projects-assignments/clients/:id/countries`, `GET /clients-projects-assignments/clients/:id/projects`, `GET /clients-projects-assignments/projects/:id/contacts`, `GET /clients-projects-assignments/employees/:id/assignments`, `GET /clients-projects-assignments/employees/:id/assignments/:assignmentId/changes`, `POST /clients-projects-assignments/employees/:id/assignments`, `PATCH /clients-projects-assignments/employees/:id/assignments/:assignmentId`, `POST /clients-projects-assignments/employees/:id/assignments/:assignmentId/finish`.
- **Notificaciones:** `GET /notifications`, `GET /notifications/automatic-delivery`.
- **Administración:** `GET /administration/users`, `POST /administration/users`, `PATCH /administration/users/:id`, `GET /administration/roles`, `POST /administration/roles`, `GET /administration/roles/:id/permissions`, `PUT /administration/roles/:id/permissions`, `GET /administration/roles/:id/changes`.
- **Importación de datos:** `GET /data-import/templates/:category`, `POST /data-import/preview`, `GET /data-import/jobs`, `GET /data-import/jobs/:id`, `GET /data-import/jobs/:id/records`, `POST /data-import/jobs/:id/execute`.
- **Acceso al portal:** `GET /portal-access/companies/:id`, `POST /portal-access/login`.
- **Indicadores:** `GET /dashboard/summary`.
- **Colaboradores:** `GET /employees`, `GET /employees/:id`, `POST /employees`, `POST /employees/:id/terminate`, `POST /employees/:id/rehire`.

## Conexión con las otras capas

Esta API comparte las colecciones Firestore documentadas en `docs/collections/` y utiliza el emulador local en `127.0.0.1:8085` con el proyecto `demo-app`. Los portales frontend consumen los servicios HTTP bajo `/api` en el puerto 8080; para que sus sesiones funcionen deben enviar la cookie y usar un origen habilitado en CORS.
