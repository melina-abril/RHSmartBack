# RH Smart · API — backend

La API Express comparte la base Cloud Firestore con los demás componentes de RH Smart. La documentación de la base está en `README.md` y `docs/database-setup.md` de este repositorio.

## Requisitos y arranque

Necesitas Node.js 24 o posterior y la base de la capa database en funcionamiento. Para desarrollo local, inicia primero su emulador de Firestore en `127.0.0.1:8085` y luego ejecuta:

```sh
npm install
npm run dev
```

Para compilar y arrancar el resultado:

```sh
npm run build
npm start
```

La API escucha en el puerto 8080 según la configuración existente. Los archivos `.env.example`, `src/config/env.ts` y `src/config/database.ts` definen la configuración del backend; no uses las variables de los scripts de carga como sustituto de su configuración. Para conectar el emulador, configura `FIREBASE_PROJECT_ID=demo-app`, `GCLOUD_PROJECT=demo-app` y `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085`. Configura `JWT_SECRET` con un valor aleatorio de al menos 32 caracteres; en producción también establece `NODE_ENV=production` y configura los orígenes CORS permitidos para los portales mediante la variable indicada en `src/config/env.ts`. Consulta el README de la base para crear el primer usuario.

## Sesión y endpoints

`GET /api/health` comprueba el estado. `POST /api/auth/login`, `POST /api/auth/logout` y `GET /api/auth/me` gestionan la sesión existente. Los endpoints de los módulos requieren sesión.

- Inicio del colaborador: `GET /api/portal-home/summary`.
- Datos y contrato: `GET /api/employees-2/profile`, `GET /api/employees-2/contract/file`.
- Perfil técnico: `GET, POST /api/technical-qualifications`; `GET /api/technical-qualifications/:id/document`.
- Beneficios: `GET /api/benefits`.
- Solicitudes: `GET /api/requests`, `GET /api/requests/form-access`, `GET /api/requests/:id`.
- Clientes y asignaciones: `GET /api/clients-projects-assignments/clients`, `GET /api/clients-projects-assignments/clients/:id/countries`, `GET /api/clients-projects-assignments/clients/:id/projects`, `GET /api/clients-projects-assignments/projects/:id/contacts`, `GET /api/clients-projects-assignments/employees/:id/assignments`, `POST /api/clients-projects-assignments/employees/:id/assignments`, `GET /api/clients-projects-assignments/employees/:id/assignments/:assignmentId/changes`, `PATCH /api/clients-projects-assignments/employees/:id/assignments/:assignmentId`, `POST /api/clients-projects-assignments/employees/:id/assignments/:assignmentId/finish`.
- Notificaciones: `GET /api/notifications`, `GET /api/notifications/automatic-delivery`.
- Administración: `GET, POST /api/administration/users`; `PATCH /api/administration/users/:id`; `GET, POST /api/administration/roles`; `GET, PUT /api/administration/roles/:id/permissions`; `GET /api/administration/roles/:id/changes`.
- Importación: `GET /api/data-import/templates/:category`, `POST /api/data-import/preview`, `GET /api/data-import/jobs`, `GET /api/data-import/jobs/:id`, `GET /api/data-import/jobs/:id/records`, `POST /api/data-import/jobs/:id/execute`.
- Acceso al portal: `GET /api/portal-access/companies/:id`, `POST /api/portal-access/login`.
- Panel: `GET /api/dashboard/summary`.
- Colaboradores: `GET, POST /api/employees`; `GET /api/employees/:id`; `POST /api/employees/:id/terminate`, `POST /api/employees/:id/rehire`.

La capa database conserva sus propias reglas, índices y scripts de carga; el backend usa sus colecciones sin crear el esquema ni cargar datos. Los portales deben consumir esta API en el puerto 8080 con el prefijo `/api` y enviar las credenciales de sesión.
