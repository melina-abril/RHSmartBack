# RH Smart · API — backend

El README.md de la raíz pertenece a la capa database; esta guía documenta únicamente la API Express.

## Requisitos y arranque

Necesitas Node.js 24 o posterior y la base Firestore de este repositorio. Sigue `docs/database-setup.md` para iniciar el emulador y cargar sus datos. Después, desde la raíz del repositorio:

```sh
npm install
npm run dev
```

Para compilar y ejecutar la versión compilada:

```sh
npm run build
npm start
```

La API escucha en el puerto 8080 por defecto. `GET /api/health` permite comprobar que responde. Para crear el primer usuario, sigue las instrucciones del README de la base; el backend no crea cuentas ni carga datos al arrancar.

## Configuración y conexión con Firestore

La configuración se lee de las variables de entorno, sin modificar los archivos de la capa database. `PORT` controla el puerto de la API (predeterminado: `8080`). `NODE_ENV=production` activa la configuración de producción; en ese entorno, `JWT_SECRET` es obligatorio y debe ser un valor aleatorio de al menos 32 caracteres. Configura el origen permitido del frontend mediante `FRONT_URL`.

En desarrollo, el emulador Firestore de la capa database escucha en `127.0.0.1:8085` con el proyecto `demo-app`. Configura `FIREBASE_PROJECT_ID=demo-app`, `GCLOUD_PROJECT=demo-app` y `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085` para utilizarlo. Para un proyecto real, configura `FIREBASE_PROJECT_ID` y las credenciales autorizadas según `docs/database-setup.md`; no establezcas `FIRESTORE_EMULATOR_HOST`. Las colecciones, reglas, índices y scripts de carga pertenecen a la capa database y no se generan desde esta API.

La sesión utiliza una cookie HTTP-only. Salvo el acceso y el endpoint de salud, las rutas bajo `/api` requieren sesión.

## Endpoints

| Módulo | Endpoints |
| --- | --- |
| Sesión | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Inicio del colaborador | `GET /api/portal-home` |
| Datos y contrato | `GET /api/employees-2/me`, `GET /api/employees-2/me/contract` |
| Formación | `GET /api/technical-profile`, `POST /api/technical-profile`, `GET /api/technical-profile/:id/document` |
| Beneficios | `GET /api/benefits` |
| Solicitudes | `GET /api/requests`, `GET /api/requests/form-access`, `GET /api/requests/:id` |
| Clientes, proyectos y asignaciones | `GET /api/clients-projects-assignments/clients`, `GET /api/clients-projects-assignments/clients/:id/countries`, `GET /api/clients-projects-assignments/clients/:id/projects`, `GET /api/clients-projects-assignments/projects/:id/contacts`, `GET /api/clients-projects-assignments/employees/:id/assignments`, `GET /api/clients-projects-assignments/employees/:id/assignments/:assignmentId/changes`, `POST /api/clients-projects-assignments/employees/:id/assignments`, `PATCH /api/clients-projects-assignments/employees/:id/assignments/:assignmentId`, `POST /api/clients-projects-assignments/employees/:id/assignments/:assignmentId/finish` |
| Notificaciones | `GET /api/notifications`, `GET /api/notifications/automatic-delivery` |
| Administración | `GET /api/administration/users`, `POST /api/administration/users`, `PATCH /api/administration/users/:id`, `GET /api/administration/roles`, `POST /api/administration/roles`, `GET /api/administration/roles/:id/permissions`, `PUT /api/administration/roles/:id/permissions`, `GET /api/administration/roles/:id/changes` |
| Importación | `GET /api/data-import/templates/:category`, `POST /api/data-import/preview`, `GET /api/data-import/jobs`, `GET /api/data-import/jobs/:id`, `GET /api/data-import/jobs/:id/records`, `POST /api/data-import/jobs/:id/execute` |
| Acceso al portal | `GET /api/portal-access/companies/:id`, `POST /api/portal-access/login` |
| Panel | `GET /api/dashboard/summary` |
| Colaboradores | `GET /api/employees`, `GET /api/employees/:id`, `POST /api/employees`, `POST /api/employees/:id/terminate`, `POST /api/employees/:id/rehire` |
