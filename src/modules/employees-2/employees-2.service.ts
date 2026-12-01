import type { CurrentUser } from '../../shared/auth/current-user.js';
import { toIsoDateTime } from '../../shared/db/db-utils.js';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '../../shared/errors/http-errors.js';
import { employees2Repository, type Employee, type EmployeeContract } from './employees-2.repository.js';
import type { ContractFileResponse, EmployeeProfileResponse } from './employees-2.schemas.js';

const optionalText = (value: string | null | undefined): string | null => value || null;

const contractDate = (value: EmployeeContract['uploadedAt']): string | null => {
  if (value === null) return null;
  return typeof value === 'string' ? value : toIsoDateTime(value);
};

const toResponse = (
  employee: Employee,
  companyName: string | null,
  contract: EmployeeContract | undefined,
): EmployeeProfileResponse => ({
  id: employee.id,
  companyId: employee.companyId,
  companyName,
  employeeNumber: optionalText(employee.employeeNumber),
  firstName: optionalText(employee.firstName),
  lastName: optionalText(employee.lastName),
  position: optionalText(employee.position),
  employmentStatus: optionalText(employee.employmentStatus),
  documentType: optionalText(employee.documentType),
  documentNumber: optionalText(employee.documentNumber),
  birthDate: optionalText(employee.birthDate),
  email: optionalText(employee.email),
  phone: optionalText(employee.phone),
  address: optionalText(employee.address),
  area: optionalText(employee.area),
  hireDate: optionalText(employee.hireDate),
  workMode: optionalText(employee.workMode),
  clientName: optionalText(employee.clientName),
  projectName: optionalText(employee.projectName),
  contract: contract && contract.storagePath ? {
    fileName: optionalText(contract.fileName),
    mimeType: optionalText(contract.mimeType),
    sizeBytes: contract.sizeBytes ?? null,
    uploadedAt: contractDate(contract.uploadedAt),
  } : null,
});

/** La identificación se obtiene exclusivamente de la cuenta vinculada a la sesión. */
const resolveOwnLegajo = async (user: CurrentUser): Promise<{
  employee: Employee;
  companyName: string | null;
}> => {
  const account = await employees2Repository.findAccountByUserId(user.id);
  if (!account || account.userId !== user.id || !account.active || !account.companyId || !account.employeeId) {
    throw new UnauthorizedError('No hay un legajo válido vinculado a tu sesión.');
  }

  const company = await employees2Repository.findCompany(account.companyId);
  if (!company || company.active === false ||
    (company.portalEnabled !== true && !company.enabledModules?.includes('employees-2'))) {
    throw new ForbiddenError('Tu empresa no tiene habilitado el acceso a estos datos.');
  }

  const employee = await employees2Repository.findEmployee(account.employeeId);
  if (!employee || employee.companyId !== account.companyId) {
    throw new UnauthorizedError('No hay un legajo válido vinculado a tu sesión.');
  }
  return { employee, companyName: optionalText(company.name) };
};

export const employees2Service = {
  async getMyEmployeeProfile(user: CurrentUser): Promise<EmployeeProfileResponse> {
    const { employee, companyName } = await resolveOwnLegajo(user);
    const contract = await employees2Repository.findContract(employee.id, employee.companyId);
    return toResponse(employee, companyName, contract);
  },

  async getMyContractFile(user: CurrentUser): Promise<ContractFileResponse> {
    const { employee } = await resolveOwnLegajo(user);
    const contract = await employees2Repository.findContract(employee.id, employee.companyId);
    if (!contract?.storagePath) {
      throw new NotFoundError('No hay un contrato disponible en tu legajo.');
    }
    const content = await employees2Repository.downloadContract(contract.storagePath);
    return {
      content,
      fileName: contract.fileName || 'contrato',
      mimeType: contract.mimeType || 'application/octet-stream',
    };
  },
};
