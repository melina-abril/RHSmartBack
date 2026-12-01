import { z } from 'zod';

export const portalCompanyParamsSchema = z.object({
  id: z.string().trim().min(1, 'Indica la empresa.'),
});

export const portalLoginSchema = z.object({
  companyId: z.string({ error: 'Indica la empresa.' }).trim().min(1, 'Indica la empresa.'),
  employeeNumber: z.string({ error: 'Ingresa tu número de legajo.' }).min(1, 'Ingresa tu número de legajo.').regex(/^[0-9]+$/, 'Ingresa un número de legajo válido.'),
  password: z.string({ error: 'Ingresa tu contraseña.' }).min(1, 'Ingresa tu contraseña.'),
});

export type PortalLoginRequest = z.output<typeof portalLoginSchema>;

export interface PortalCompanyResponse {
  id: string;
  name: string;
  portalEnabled: boolean;
}

export interface PortalLoginResponse {
  companyId: string;
  employeeNumber: string;
  accountId: string;
}
