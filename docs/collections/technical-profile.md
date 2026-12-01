# Módulo: formación del colaborador

## technicalQualifications

Cursos, certificaciones y títulos asociados a un legajo. Id del documento: `TQ-0001`, `TQ-0002`… El script de carga requiere que `employees/E-0001` exista previamente y toma su `companyId`, para que los registros pertenezcan a la misma empresa. Los archivos de ejemplo son imágenes PNG ficticias; el registro histórico sin documento muestra el caso «Sin documento».

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| companyId | string | sí | Empresa del legajo; se obtiene del colaborador existente |
| employeeId | string → employees | sí | Id del colaborador al que pertenece la formación |
| type | string | sí | `COURSE`, `CERTIFICATION` o `DEGREE` |
| name | string | sí | Nombre de la formación |
| institution | string | sí | Institución que la otorgó |
| obtainedAt | timestamp | sí | Fecha de obtención; el mes y el año se derivan de ella |
| documentName | string \| null | no | Nombre del documento, si existe |
| documentContentType | string \| null | no | Tipo MIME del documento (`application/pdf`, `image/jpeg` o `image/png`) |
| documentData | bytes \| null | no | Contenido del documento; junto con nombre y tipo forma el adjunto |
| createdAt | timestamp | sí | Alta del registro |

El alta de una nueva formación exige los tres campos del documento y debe escribir el registro y su archivo en una única operación: no se admite un adjunto parcial. Los valores nulos de los tres campos corresponden únicamente a registros históricos sin documento. La consulta y la descarga deben comprobar la empresa y el legajo vinculados a la sesión.

Índices: `employeeId` + `obtainedAt` desc (formación del colaborador ordenada por fecha).
