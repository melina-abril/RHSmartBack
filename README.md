# RH Smart · API — Firestore

Base Cloud Firestore compartida por la API de RH Smart. Esta estructura inicial todavía no incluye colecciones ni datos de funcionalidades. Las reglas deniegan el acceso directo; el backend utiliza el SDK de administración.

## Requisitos

- Node.js 24 o posterior y npm.
- Para desplegar en un proyecto real, acceso a Firebase y credenciales autorizadas.

## Emulador local

```sh
npm install
npm run emulator
```

El emulador de Firestore escucha en `127.0.0.1:8085` y su panel está en `http://127.0.0.1:4005`. Cuando se hayan generado scripts de carga, ejecútalos en otra terminal con `npm run seed:emulator`. También puedes comprobarlos con `npm run test:seeds`. El runner aplica los scripts versionados en orden y registra los aplicados en `_seedHistory`.

## Proyecto real

Configura `FIREBASE_PROJECT_ID` y `GOOGLE_APPLICATION_CREDENTIALS` con el identificador del proyecto y la ruta a un archivo de credenciales autorizado. Tras generar los scripts de carga, ejecuta `npm run seed`. Para desplegar las reglas y los índices, ejecuta `npm run deploy:firestore`.

Cuando exista el esquema de usuarios, crea el administrador inicial con `npm run create-admin -- --email=admin@example.com --name="Administrador" --role=<ROL_ADMINISTRADOR>`, sustituyendo el correo y el código de rol por los aprobados para el entorno. Define `ADMIN_PASSWORD` antes de ejecutarlo o guarda la contraseña aleatoria que el comando muestra una sola vez. Para restablecerla, repite el comando con `--reset`. En el emulador, utiliza `npm run create-admin:emulator --` con los mismos argumentos.

## Colecciones y scripts

Todavía no hay colecciones ni scripts de carga. Los pasos posteriores documentarán cada colección en `docs/collections/` y agregarán sus scripts versionados en `firestore/seeds/`. Los índices compuestos se incorporarán a `firestore.indexes.json` según las consultas de esas colecciones.
