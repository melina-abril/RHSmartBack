# RH Smart · API — backend

API REST de RH Smart para el backoffice de Recursos Humanos y el Portal del colaborador. Este documento se mantiene separado de `README.md`, que pertenece a la capa de base de datos en este repositorio.

## Requisitos y arranque

- Node.js 24 o posterior y npm.
- Cloud Firestore disponible. Para desarrollo local, levanta el emulador de la capa de base de datos siguiendo `README.md`; escucha en `127.0.0.1:8085` con el proyecto `demo-app`.

```sh
npm install
npm run dev
```

Para compilar y ejecutar la versión compilada:

```sh
npm run build
npm start
```

La API escucha en el puerto 8080 según la configuración de la arquitectura. El proceso carga `.env` si existe; consulta el archivo fijo `.env.example` para las variables de configuración. Para el emulador, configura `FIREBASE_PROJECT_ID=demo-app`, `GCLOUD_PROJECT=demo-app` y `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085`. En producción, configura `NODE_ENV=production` y un `JWT_SECRET` aleatorio de al menos 32 caracteres. Configura los orígenes CORS permitidos para los portales mediante la variable indicada en `.env.example`. El backend usa el SDK de administración de Firestore; no crea colecciones ni carga datos al arrancar.

## Sesión y endpoints

`GET /api/health` y `POST /api/auth/login` son públicos. La sesión se mantiene en una cookie HTTP-only. Las rutas de los módulos requieren sesión.

| Módulo | Método | Endpoint | Operación |
| --- | --- | --- | --- |
| Sesión | POST | `/api/auth/login` | Iniciar sesión |
| Sesión | POST | `/api/auth/logout` | Cerrar sesión |
| Sesión | GET | `/api/auth/me` | Consultar el usuario actual |
| Pantalla principal | GET | `/api/dashboard/summary` | Consultar indicadores |
| Gestión de colaboradores | GET | `/api/employees` | Listar y filtrar colaboradores |
| Gestión de colaboradores | GET | `/api/employees/:id` | Consultar ficha e historial |
| Gestión de colaboradores | POST | `/api/employees` | Dar de alta a un colaborador |
| Gestión de colaboradores | POST | `/api/employees/:id/terminate` | Registrar un egreso |
| Gestión de colaboradores | POST | `/api/employees/:id/rehire` | Registrar un reingreso |

Para crear la primera cuenta administradora, sigue las instrucciones de `README.md` de la capa de base de datos. Los portales deben llamar a esta API en el puerto 8080 y enviar la cookie de sesión. Los datos del backend se leen de las colecciones Firestore preparadas por los scripts de esa capa; el proyecto del emulador y su puerto deben coincidir en ambas capas.
