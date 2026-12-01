import { compare } from 'bcryptjs';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '../../shared/errors/http-errors.js';
import { portalAccessRepository } from './portal-access.repository.js';
import type { PortalCompanyResponse, PortalLoginRequest, PortalLoginResponse } from './portal-access.schemas.js';

const toCompanyResponse = (company: { id: string; name: string; portalEnabled: boolean }): PortalCompanyResponse => ({
  id: company.id,
  name: company.name,
  portalEnabled: company.portalEnabled,
});

export const portalAccessService = {
  async getPortalCompany(id: string): Promise<PortalCompanyResponse> {
    const company = await portalAccessRepository.findCompany(id);
    if (!company) throw new NotFoundError('No existe la empresa indicada.');
    return toCompanyResponse(company);
  },

  async loginToPortal(request: PortalLoginRequest): Promise<PortalLoginResponse> {
    const company = await portalAccessRepository.findCompany(request.companyId);
    if (!company) throw new NotFoundError('No existe la empresa indicada.');
    if (!company.portalEnabled) throw new ForbiddenError('El portal no está habilitado para tu empresa.');

    const account = await portalAccessRepository.findAccount(company.id, request.employeeNumber);
    if (!account || !account.active || account.companyId !== company.id || account.employeeNumber !== request.employeeNumber) {
      throw new UnauthorizedError('Legajo o contraseña incorrectos.');
    }
    if (!(await compare(request.password, account.passwordHash))) {
      throw new UnauthorizedError('Legajo o contraseña incorrectos.');
    }

    return {
      companyId: account.companyId,
      employeeNumber: account.employeeNumber,
      accountId: account.id,
    };
  },
};
