import { toIsoDateTime } from '../../shared/db/db-utils.js';
import { ForbiddenError, NotFoundError } from '../../shared/errors/http-errors.js';
import { toPageResponse, type PageResponse } from '../../shared/http/page.js';
import { requestsRepository, type EmployeeRequest, type RequestScope } from './requests.repository.js';
import type { RequestFormAccessResponse, RequestListQuery, RequestResponse } from './requests.schemas.js';

const toResponse = (request: EmployeeRequest): RequestResponse => ({
  id: request.id,
  requestNumber: request.requestNumber,
  type: request.type,
  submittedAt: toIsoDateTime(request.submittedAt),
  startDate: toIsoDateTime(request.startDate),
  endDate: toIsoDateTime(request.endDate),
  status: request.status,
  reason: request.reason,
  resolvedAt: request.resolvedAt ? toIsoDateTime(request.resolvedAt) : null,
  resolutionResult: request.resolutionResult,
  rejectionReason: request.rejectionReason,
});

const authorizedScope = async (userId: string): Promise<RequestScope> => {
  const scope = await requestsRepository.findScopeForUser(userId);
  if (!scope) throw new ForbiddenError('Tu empresa o legajo no tiene acceso a las solicitudes.');
  return scope;
};

export const requestsService = {
  async listMyRequests(userId: string, query: RequestListQuery): Promise<PageResponse<RequestResponse>> {
    const scope = await authorizedScope(userId);
    const { items, total } = await requestsRepository.findPage(scope, query);
    return toPageResponse(items.map(toResponse), total, query);
  },

  async getMyRequest(userId: string, id: string): Promise<RequestResponse> {
    const scope = await authorizedScope(userId);
    const request = await requestsRepository.findById(id, scope);
    if (!request) throw new NotFoundError('La solicitud no está disponible.');
    return toResponse(request);
  },

  async getRequestFormAccess(userId: string): Promise<RequestFormAccessResponse> {
    await authorizedScope(userId);
    // No hay un destino del formulario de RH registrado en el contrato disponible.
    // Comprobar la sesión no crea una solicitud ni autoriza a inventar una URL.
    return { available: false, url: null };
  },
};
