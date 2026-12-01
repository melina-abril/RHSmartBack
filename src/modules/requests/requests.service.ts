import { toIsoDate, toIsoDateTime } from '../../shared/db/db-utils.js';
import { ForbiddenError, NotFoundError } from '../../shared/errors/http-errors.js';
import { toPageResponse, type PageResponse } from '../../shared/http/page.js';
import {
  requestsRepository,
  type EmployeeRequest,
  type RequestIdentity,
} from './requests.repository.js';
import type {
  RequestFormAccessResponse,
  RequestListQuery,
  RequestResponse,
} from './requests.schemas.js';

const toResponse = (request: EmployeeRequest): RequestResponse => ({
  id: request.id,
  requestNumber: request.requestNumber,
  type: request.type,
  submittedAt: toIsoDateTime(request.submittedAt),
  startDate: toIsoDate(request.startDate),
  endDate: toIsoDate(request.endDate),
  status: request.status,
  reason: request.reason,
  resolvedAt: request.resolvedAt ? toIsoDateTime(request.resolvedAt) : null,
  resolutionResult: request.resolutionResult,
  rejectionReason: request.rejectionReason,
});

const authorizedIdentity = async (userId: string): Promise<RequestIdentity> => {
  const identity = await requestsRepository.findIdentity(userId);
  if (!identity || !(await requestsRepository.hasPortalAccess(identity))) {
    throw new ForbiddenError('No tienes acceso a las solicitudes del portal.');
  }
  return identity;
};

export const requestsService = {
  async listMyRequests(userId: string, query: RequestListQuery): Promise<PageResponse<RequestResponse>> {
    const identity = await authorizedIdentity(userId);
    const { items, total } = await requestsRepository.findPage(identity, query);
    return toPageResponse(items.map(toResponse), total, query);
  },

  async getRequestFormAccess(userId: string): Promise<RequestFormAccessResponse> {
    await authorizedIdentity(userId);
    // Solo confirma el acceso: abrir el formulario existente no crea una solicitud.
    return { authorized: true };
  },

  async getMyRequest(userId: string, id: string): Promise<RequestResponse> {
    const identity = await authorizedIdentity(userId);
    const request = await requestsRepository.findById(id, identity);
    if (!request) throw new NotFoundError('La solicitud no está disponible.');
    return toResponse(request);
  },
};
