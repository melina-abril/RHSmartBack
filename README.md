# RH Smart · API

API compartida para Gestión de RR.HH y el Portal del colaborador.

## Requisitos

- Node.js 24 o superior.
- Cloud Firestore disponible. Para desarrollo, levanta el emulador siguiendo el README de la capa database.

## Configuración

Consulta `.env.example` para las variables de conexión a Firestore y de sesión que lee la aplicación. `PORT` tiene como valor predeterminado `8080`. Configura el origen del frontend mediante `FRONT_URL` según el ejemplo de entorno.

En producción, configura `NODE_ENV=production` y un `JWT_SECRET` obligatorio de al menos 32 caracteres aleatorios. No incluyas secretos en el repositorio.

## Arranque

```sh
npm install
npm run dev
```

Para compilar y ejecutar:

```sh
npm run build
npm start
```

## Endpoints disponibles

- `GET /api/health`: estado de la API.
- `POST /api/auth/login`: inicio de sesión.
- `POST /api/auth/logout`: cierre de sesión.
- `GET /api/auth/me`: usuario de la sesión actual.

Los módulos de negocio se incorporarán en generaciones posteriores. Consulta el README de la capa database para crear el primer usuario; esta estructura no carga usuarios de ejemplo.
