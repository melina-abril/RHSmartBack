import { newId, nowTimestamp, toIsoDateTime, toTimestamp } from '../../shared/db/db-utils.js';
import { BusinessRuleError, ConflictError, NotFoundError } from '../../shared/errors/http-errors.js';
import { toPageResponse, type PageResponse } from '../../shared/http/page.js';
import { clientsProjectsAssignmentsRepository as repository, type Assignment, type AssignmentDocument, type AssignmentSnapshotDocument, type Client, type ClientCountry, type Project, type ProjectContact, type AssignmentChange } from './clients-projects-assignments.repository.js';
import type { AssignmentChangeResponse, AssignmentQuery, AssignmentResponse, AssignmentValues, CatalogQuery, ClientResponse, ContactResponse, CountryResponse, CreateAssignmentRequest, FinishAssignmentRequest, ProjectQuery, ProjectResponse, UpdateAssignmentRequest } from './clients-projects-assignments.schemas.js';

const missing = () => new NotFoundError('No se encontró el registro solicitado.');
const invalid = (message: string) => new BusinessRuleError('INVALID_SELECTION', message);
const dateOf = (value: string) => toTimestamp(`${value}T00:00:00.000Z`);
const dayOf = (value: { toDate(): Date }) => value.toDate().toISOString().slice(0, 10);

function values(value: AssignmentSnapshotDocument): AssignmentValues {
  return {
    clientId: value.clientId, clientCountryId: value.clientCountryId,
    projectId: value.projectId, projectCountryId: value.projectCountryId,
    projectContactId: value.projectContactId, clientName: value.clientName,
    countryName: value.countryName, projectName: value.projectName,
    projectContactName: value.projectContactName, role: value.role,
    startDate: dayOf(value.startDate), endDate: value.endDate ? dayOf(value.endDate) : null,
    status: value.status,
  };
}
function assignmentDto(value: Assignment): AssignmentResponse {
  return { id: value.id, employeeId: value.employeeId, ...values(value), updatedAt: toIsoDateTime(value.updatedAt) };
}
function changeDto(value: AssignmentChange): AssignmentChangeResponse {
  return {
    id: value.id, assignmentId: value.assignmentId, employeeId: value.employeeId,
    actorId: value.actorId, action: value.action, occurredAt: toIsoDateTime(value.occurredAt),
    before: value.before ? values(value.before) : null, after: values(value.after),
  };
}

async function employeeHireDate(employeeId: string): Promise<string> {
  const employee = await repository.findEmployee(employeeId);
  if (!employee) throw missing();
  const periods = employee.employmentPeriods;
  const firstPeriod = Array.isArray(periods) ? periods[0] : undefined;
  const periodDate = typeof firstPeriod === 'object' && firstPeriod !== null && 'startDate' in firstPeriod ? firstPeriod.startDate : undefined;
  const candidate = periodDate ?? employee.hireDate;
  if (typeof candidate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(candidate)) return candidate.slice(0, 10);
  throw new BusinessRuleError('EMPLOYMENT_PERIOD_REQUIRED', 'El colaborador necesita un período laboral registrado.');
}

async function selection(clientId: string, countryId: string, projectId: string, projectCountryId: string, contactId: string | null, requireActive: boolean): Promise<{ client: Client; country: ClientCountry; project: Project; contact: ProjectContact | undefined }> {
  const [client, country, project, projectCountry, contact] = await Promise.all([
    repository.findClient(clientId), repository.findCountry(countryId), repository.findProject(projectId),
    repository.findProjectCountry(projectCountryId), contactId ? repository.findContact(contactId) : Promise.resolve(undefined),
  ]);
  if (!client || !country || !project || !projectCountry) throw invalid('No hay opciones disponibles para esta selección.');
  if (country.clientId !== client.id || project.clientId !== client.id ||
      projectCountry.projectId !== project.id || projectCountry.clientCountryId !== country.id ||
      (contactId !== null && (!contact || contact.projectId !== project.id))) {
    throw invalid('El cliente, país, proyecto y referente deben corresponderse.');
  }
  if (requireActive && (!client.active || !country.active || !project.active || (contact && !contact.active))) {
    throw invalid('No hay opciones disponibles para esta selección.');
  }
  return { client, country, project, contact };
}

function validateDates(start: string, end: string | null, hire: string): void {
  if (start < hire) throw new BusinessRuleError('BEFORE_EMPLOYMENT', 'El inicio no puede preceder al ingreso del período laboral.');
  if (end !== null && end < start) throw new BusinessRuleError('END_BEFORE_START', 'La finalización no puede preceder al inicio.');
}

export const clientsProjectsAssignmentsService = {
  async listClients(query: CatalogQuery): Promise<PageResponse<ClientResponse>> {
    const result = await repository.findClients(query);
    return toPageResponse(result.items.map(({ id, name, active }) => ({ id, name, active })), result.total, query);
  },
  async listClientCountries(id: string, query: CatalogQuery): Promise<PageResponse<CountryResponse>> {
    if (!await repository.findClient(id)) throw missing();
    const result = await repository.findCountries(id, query);
    return toPageResponse(result.items.map(({ id: countryId, clientId, countryCode, countryName, active }) => ({ id: countryId, clientId, countryCode, countryName, active })), result.total, query);
  },
  async listClientProjects(id: string, query: ProjectQuery): Promise<PageResponse<ProjectResponse>> {
    if (!await repository.findClient(id)) throw missing();
    if (query.countryId) {
      const country = await repository.findCountry(query.countryId);
      if (!country || country.clientId !== id) throw invalid('El país no corresponde al cliente.');
    }
    const result = await repository.findProjects(id, query);
    return toPageResponse(result.items.map(({ id: projectId, clientId, name, active }) => ({ id: projectId, clientId, name, active })), result.total, query);
  },
  async listProjectContacts(id: string, query: CatalogQuery): Promise<PageResponse<ContactResponse>> {
    if (!await repository.findProject(id)) throw missing();
    const result = await repository.findContacts(id, query);
    return toPageResponse(result.items.map(({ id: contactId, projectId, name, email, active }) => ({ id: contactId, projectId, name, email, active })), result.total, query);
  },
  async listEmployeeAssignments(id: string, query: AssignmentQuery): Promise<PageResponse<AssignmentResponse>> {
    if (!await repository.findEmployee(id)) throw missing();
    const result = await repository.findAssignments(id, query);
    return toPageResponse(result.items.map(assignmentDto), result.total, query);
  },
  async listAssignmentChanges(id: string, assignmentId: string, query: AssignmentQuery): Promise<PageResponse<AssignmentChangeResponse>> {
    if (!await repository.findEmployee(id)) throw missing();
    const assignment = await repository.findAssignment(assignmentId);
    if (!assignment || assignment.employeeId !== id) throw missing();
    const result = await repository.findChanges(assignmentId, query);
    return toPageResponse(result.items.map(changeDto), result.total, query);
  },
  async createAssignment(employeeId: string, request: CreateAssignmentRequest, actorId: string): Promise<AssignmentResponse> {
    const hire = await employeeHireDate(employeeId);
    validateDates(request.startDate, null, hire);
    const selected = await selection(request.clientId, request.clientCountryId, request.projectId, request.projectCountryId, request.projectContactId ?? null, true);
    if (await repository.existsActiveDuplicate(employeeId, request.projectId, request.clientCountryId)) {
      throw new ConflictError('Ya existe una asignación vigente para este proyecto y país.', 'projectId');
    }
    const now = nowTimestamp();
    const document: AssignmentDocument = {
      employeeId, clientId: selected.client.id, clientCountryId: selected.country.id,
      projectId: selected.project.id, projectCountryId: request.projectCountryId,
      projectContactId: selected.contact?.id ?? null, clientName: selected.client.name,
      countryName: selected.country.countryName, projectName: selected.project.name,
      projectContactName: selected.contact?.name ?? null, role: request.role,
      startDate: dateOf(request.startDate), endDate: null, status: 'ACTIVE',
      createdById: actorId, updatedById: actorId, createdAt: now, updatedAt: now,
    };
    return assignmentDto(await repository.insert(newId(), newId(), document, actorId));
  },
  async updateAssignment(employeeId: string, assignmentId: string, request: UpdateAssignmentRequest, actorId: string): Promise<AssignmentResponse> {
    const hire = await employeeHireDate(employeeId);
    const current = await repository.findAssignment(assignmentId);
    if (!current || current.employeeId !== employeeId) throw missing();
    validateDates(request.startDate, request.endDate, hire);
    if (current.status === 'FINISHED' && request.endDate === null) throw new BusinessRuleError('ASSIGNMENT_FINISHED', 'Una asignación terminada no puede volver a estar vigente.');
    const selected = await selection(current.clientId, request.clientCountryId, current.projectId, request.projectCountryId, request.projectContactId, false);
    const status = request.endDate === null ? 'ACTIVE' : 'FINISHED';
    if (status === 'ACTIVE' && await repository.existsActiveDuplicate(employeeId, current.projectId, request.clientCountryId, assignmentId)) {
      throw new ConflictError('Ya existe una asignación vigente para este proyecto y país.', 'clientCountryId');
    }
    const updated = await repository.update(assignmentId, newId(), {
      ...current, clientCountryId: selected.country.id, projectCountryId: request.projectCountryId,
      projectContactId: selected.contact?.id ?? null, countryName: selected.country.countryName,
      projectContactName: selected.contact?.name ?? null, role: request.role,
      startDate: dateOf(request.startDate), endDate: request.endDate ? dateOf(request.endDate) : null,
      status, updatedById: actorId,
    }, actorId, 'UPDATED');
    if (!updated) throw missing();
    return assignmentDto(updated);
  },
  async finishAssignment(employeeId: string, assignmentId: string, request: FinishAssignmentRequest, actorId: string): Promise<AssignmentResponse> {
    if (!await repository.findEmployee(employeeId)) throw missing();
    const current = await repository.findAssignment(assignmentId);
    if (!current || current.employeeId !== employeeId) throw missing();
    if (current.status !== 'ACTIVE') throw new BusinessRuleError('ASSIGNMENT_FINISHED', 'Esta asignación ya está terminada.');
    if (request.endDate < dayOf(current.startDate)) throw new BusinessRuleError('END_BEFORE_START', 'La finalización no puede preceder al inicio.');
    const updated = await repository.update(assignmentId, newId(), {
      ...current, endDate: dateOf(request.endDate), status: 'FINISHED', updatedById: actorId,
    }, actorId, 'FINISHED');
    if (!updated) throw missing();
    return assignmentDto(updated);
  },
};
