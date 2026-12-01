# Módulo: portal-access

## companies

Empresas del contexto de acceso y habilitación del portal. Id del documento: código fijo (`COMP-001`…).

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| name | string | sí | Nombre visible de la empresa |
| portalEnabled | boolean | sí | Si la empresa tiene habilitado el portal |
| createdAt | timestamp | sí | Alta del documento |

## portalAccounts

Credenciales de acceso al portal vinculadas a una empresa y un número de legajo. Id del documento: código de empresa y legajo con sus ceros iniciales (`COMP-001-00042`…). El legajo se guarda como string para conservar esos ceros. La cuenta no sustituye al legajo laboral: el backend debe comprobar que corresponde a la misma empresa antes de conceder acceso a información laboral.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| companyId | string → companies | sí | Empresa a la que pertenece la cuenta |
| employeeNumber | string | sí | Número de legajo, solo dígitos y con ceros iniciales |
| active | boolean | sí | Si la cuenta puede ingresar |
| passwordHash | string | sí | Hash bcrypt de la contraseña; en los datos de ejemplo corresponde a `Demo1234!` |
| createdAt | timestamp | sí | Alta del documento |

La autenticación debe obtener la cuenta usando la empresa del contexto de acceso y el número de legajo, comprobar `portalEnabled` y `active`, verificar `passwordHash` y vincular la sesión exclusivamente a esa empresa y ese legajo. No debe permitir que el colaborador elija otra empresa desde el formulario.

Índices compuestos: ninguno; el id del documento permite obtener directamente la cuenta por empresa y legajo.
