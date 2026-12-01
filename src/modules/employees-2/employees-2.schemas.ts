import { z } from 'zod';

export const contractQuerySchema = z.object({
  action: z.enum(['open', 'download'], { error: 'Elige una acción válida.' }).default('open'),
});
export type ContractQuery = z.output<typeof contractQuerySchema>;

export interface ContractMetadataResponse {
  fileName: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  uploadedAt: string | null;
}

export interface EmployeeProfileResponse {
  id: string;
  companyId: string;
  employeeNumber: string;
  firstName: string | null;
  lastName: string | null;
  documentType: string | null;
  documentNumber: string | null;
  birthDate: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  companyName: string | null;
  position: string | null;
  department: string | null;
  hireDate: string | null;
  employmentStatus: string | null;
  workMode: string | null;
  clientName: string | null;
  projectName: string | null;
  contract: ContractMetadataResponse | null;
}
