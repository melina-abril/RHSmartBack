# Base de datos de RH Smart · API

La API usa Cloud Firestore mediante el SDK de administración. Las reglas niegan el acceso directo de clientes; las consultas se realizan a través del backend. El README de la raíz pertenece al backend y no se modifica desde esta capa.

## Requisitos y emulador

Se necesita Node.js 24 o superior. Desde la raíz del repositorio:

```sh
npm install
npm run emulator
```

En otra terminal, carga los datos de ejemplo:

```sh
npm run seed:emulator
```

El emulador de Firestore escucha en `127.0.0.1:8085` y su panel está en el puerto `4005`. El runner aplica los scripts de `firestore/seeds` por versión y registra los aplicados en `_seedHistory`. Para comprobarlos en un emulador temporal, ejecuta `npm run test:seeds`.

## Colecciones y scripts

| Script | Módulo | Colecciones |
|---|---|---|
| `firestore/seeds/V2__employees.js` | Gestión de colaboradores | `employees`, `employeeAssignments`, `employeeMovements` |

El módulo de pantalla principal no crea colecciones propias. Consulta `docs/collections/employees.md` para el esquema de las colecciones del módulo de colaboradores.

## Administrador inicial

Después de cargar los datos, crea la cuenta administradora con la herramienta fija del proyecto. Indica el correo y nombre deseados; la herramienta toma la contraseña de `ADMIN_PASSWORD` o genera una y la muestra una sola vez. No almacenes contraseñas en scripts de carga.

```sh
npm run create-admin:emulator -- --email=admin@example.com --name="Administrador de ejemplo"
```

Para un proyecto real, configura las credenciales de Google y usa `npm run create-admin -- --email=admin@example.com --name="Administrador de ejemplo"`. Para restablecer su contraseña, añade `--reset`.

## Conexión con el backend

El backend escucha en el puerto `8080` y se conecta a Firestore mediante `FIREBASE_PROJECT_ID` y, en desarrollo, `FIRESTORE_EMULATOR_HOST`. Usa el mismo identificador de proyecto en ambas capas: `FIREBASE_PROJECT_ID=demo-app` y `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085` para el emulador. La configuración de ejemplo de estas variables está en el `.env.example` existente del backend; esta capa no lo reemplaza.

## Proyecto real

Configura `GOOGLE_APPLICATION_CREDENTIALS` y `FIREBASE_PROJECT_ID` para el proyecto de destino. Después ejecuta:

```sh
npm run seed
npm run deploy:firestore
```

El último comando despliega `firestore.rules` y `firestore.indexes.json`. Antes de añadir una consulta que filtre por un campo y ordene por otro, incorpora el índice compuesto correspondiente; los índices de un solo campo los crea Firestore automáticamente.
