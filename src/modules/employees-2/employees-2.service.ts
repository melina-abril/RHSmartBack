import type { CurrentUser } from '../../shared/auth/current-user.js';
import { toIsoDateTime } from '../../shared/db/db-utils.js';
import { ForbiddenError, NotFoundError } from '../../shared/errors/http-errors.js';
import { employees2Repository, type Employee, type EmployeeContract } from './employees-2.repository.js';
import type { ContractMetadataResponse, EmployeeProfileResponse } from './employees-2.schemas.js';

const textOrNull = (value: string | null | undefined): string | null => value ?? null;

const contractMetadata = (contract: EmployeeContract): ContractMetadataResponse => ({
  fileName: contract.fileName,
  mimeType: contract.mimeType,
  sizeBytes: contract.sizeBytes,
  uploadedAt: contract.uploadedAt ? toIsoDateTime(contract.uploadedAt) : null,
});

const toResponse = (employee: Employee, contract: EmployeeContract | undefined): EmployeeProfileResponse => ({
  id: employee.id,
  companyId: employee.companyId,
  employeeNumber: employee.employeeNumber ?? employee.id,
  firstName: textOrNull(employee.firstName),
  lastName: textOrNull(employee.lastName),
  documentType: textOrNull(employee.documentType),
  documentNumber: textOrNull(employee.documentNumber),
  birthDate: textOrNull(employee.birthDate),
  email: textOrNull(employee.email),
  phone: textOrNull(employee.phone),
  address: textOrNull(employee.address),
  companyName: textOrNull(employee.companyName),
  position: textOrNull(employee.position),
  department: textOrNull(employee.department),
  hireDate: textOrNull(employee.hireDate),
  employmentStatus: textOrNull(employee.employmentStatus),
  workMode: textOrNull(employee.workMode),
  clientName: textOrNull(employee.clientName),
  projectName: textOrNull(employee.projectName),
  contract: contract && contract.storagePath ? contractMetadata(contract) : null,
});

const ownEmployee = async (user: CurrentUser): Promise<Employee> => {
  const employee = await employees2Repository.findEmployeeByUserId(user.id);
  if (!employee || !employee.companyId || !employee.employeeNumber) {
    throw new ForbiddenError('Tu sesión no está vinculada a un legajo y una empresa válidos.');
  }
  return employee;
};

export interface ContractFile {
  contents: Buffer;
  fileName: string;
  mimeType: string;
}

export const employees2Service = {
  async getMyEmployeeProfile(user: CurrentUser): Promise<EmployeeProfileResponse> {
    const employee = await ownEmployee(user);
    const contract = await employees2Repository.findContract(employee.id, employee.companyId);
    return toResponse(employee, contract);
  },

  async getMyContract(user: CurrentUser): Promise<ContractFile> {
    const employee = await ownEmployee(user);
    const contract = await employees2Repository.findContract(employee.id, employee.companyId);
    if (!contract?.storagePath) {
      throw new NotFoundError('No hay un contrato disponible en tu legajo.');
    }
    const contents = await employees2Repository.readContractFile(contract.storagePath);
    return {
      contents,
      fileName: contract.fileName || 'contrato',
      mimeType: contract.mimeType || 'application/octet-stream',
    };
  },
};
