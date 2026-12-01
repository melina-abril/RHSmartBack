import { z } from 'zod';

export const contractFileQuerySchema = z.object({
  disposition: z.enum(['inline', 'attachment'], { error: 'Elige una forma válida de abrir el contrato.' }).default('inline'),
});
export type ContractFileQuery = z.output<typeof contractFileQuerySchema>;

export interface EmployeeProfileResponse {
  id: string;
  companyId: string;
  companyName: string | null;
  employeeNumber: string | null;
  firstName: string | null;
  lastName: string | null;
  position: string | null;
  employmentStatus: string | null;
  documentType: string | null;
  documentNumber: string | null;
  birthDate: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  area: string | null;
  hireDate: string | null;
  workMode: string | null;
  clientName: string | null;
  projectName: string | null;
  contract: {
    fileName: string | null;
    mimeType: string | null;
    sizeBytes: number | null;
    uploadedAt: string | null;
  } | null;
}

export interface ContractFileResponse {
  content: Buffer;
  fileName: string;
  mimeType: string;
}
