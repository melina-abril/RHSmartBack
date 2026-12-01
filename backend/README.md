# RH Smart · API — Backend

API REST con Node.js 24, Express 5 y TypeScript. El README.md de la raíz pertenece a la capa de base de datos; este documento describe únicamente el backend.

## Requisitos y arranque

Instala Node.js 24 o posterior y levanta la base Firestore siguiendo el README.md de la raíz. Después ejecuta:

```sh
npm install
npm run dev
```

Para compilar y arrancar el código compilado:

```sh
npm run build
npm start
```

La API escucha en el puerto 8080 por defecto. `src/app.ts` monta los módulos bajo `/api`; salvo los endpoints públicos de autenticación y salud, las rutas requieren sesión.

## Configuración y conexión con Firestore

Consulta `src/config/env.ts`, `src/config/database.ts` y el archivo fijo `.env.example` para los valores por defecto y la configuración disponible. `PORT` configura el puerto de la API; `NODE_ENV=production` activa el modo de producción. En producción, configura `JWT_SECRET` con un valor aleatorio de al menos 32 caracteres y configura el origen permitido del frontend mediante la variable de CORS definida en `src/config/env.ts`.

La base compartida es Cloud Firestore. En desarrollo, el proyecto del emulador es `demo-app` y Firestore escucha en `127.0.0.1:8085`. `src/config/database.ts` realiza la conexión: configura `FIREBASE_PROJECT_ID`, `FIRESTORE_EMULATOR_HOST` y `GCLOUD_PROJECT` según `.env.example` y las instrucciones de la capa de base de datos. No es necesario crear colecciones desde la API; los scripts y las reglas de Firestore pertenecen a la capa de base de datos. Para crear el primer administrador, sigue las instrucciones del README.md de la raíz.

## Endpoints

La sesión y la salud están implementadas en archivos fijos: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` y `GET /api/health`.

- **Clientes, proyectos y asignaciones:** `GET /api/clients-projects-assignments/clients`; `GET /api/clients-projects-assignments/clients/:id/countries`; `GET /api/clients-projects-assignments/clients/:id/projects`; `GET /api/clients-projects-assignments/projects/:id/contacts`; `GET /api/clients-projects-assignments/employees/:id/assignments`; `GET /api/clients-projects-assignments/employees/:id/assignments/:assignmentId/changes`; `POST /api/clients-projects-assignments/employees/:id/assignments`; `PATCH /api/clients-projects-assignments/employees/:id/assignments/:assignmentId`; `POST /api/clients-projects-assignments/employees/:id/assignments/:assignmentId/finish`.
- **Notificaciones:** `GET /api/notifications`; `GET /api/notifications/automatic-delivery`.
- **Administración:** `GET /api/administration/users`; `POST /api/administration/users`; `PATCH /api/administration/users/:id`; `GET /api/administration/roles`; `POST /api/administration/roles`; `GET /api/administration/roles/:id/permissions`; `PUT /api/administration/roles/:id/permissions`; `GET /api/administration/roles/:id/changes`.
- **Importación de datos:** `GET /api/data-import/templates/:category`; `POST /api/data-import/preview`; `GET /api/data-import/jobs`; `GET /api/data-import/jobs/:id`; `GET /api/data-import/jobs/:id/records`; `POST /api/data-import/jobs/:id/execute`.
- **Acceso al portal:** `GET /api/portal-access/companies/:id`; `POST /api/portal-access/login`.
- **Pantalla principal:** `GET /api/dashboard/summary`.
- **Colaboradores:** `GET /api/employees`; `GET /api/employees/:id`; `POST /api/employees`; `POST /api/employees/:id/terminate`; `POST /api/employees/:id/rehire`.
