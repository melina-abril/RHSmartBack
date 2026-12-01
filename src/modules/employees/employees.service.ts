import { toIsoDate, toTimestamp } from '../../shared/db/db-utils.js';
import { BusinessRuleError, ConflictError, NotFoundError } from '../../shared/errors/http-errors.js';
import { toPageResponse, type PageResponse } from '../../shared/http/page.js';
import { employeesRepository, type Employee, type EmployeeAssignment, type EmployeeMovement } from './employees.repository.js';
import type { EmployeeAssignmentResponse, EmployeeListItem, EmployeeListQuery, EmployeeMovementRequest, EmployeeMovementResponse, EmployeeRequest, EmployeeResponse } from './employees.schemas.js';

const notFound = (id: string): NotFoundError => new NotFoundError(`No existe el colaborador ${id}.`);

const assignmentResponse = (assignment: EmployeeAssignment): EmployeeAssignmentResponse => ({
  id: assignment.id,
  employeeId: assignment.employeeId,
  clientName: assignment.clientName,
  projectName: assignment.projectName,
  referenceName: assignment.referenceName,
  startDate: toIsoDate(assignment.startDate),
  endDate: assignment.endDate === null ? null : toIsoDate(assignment.endDate),
});

const movementResponse = (movement: EmployeeMovement): EmployeeMovementResponse => ({
  id: movement.id,
  employeeId: movement.employeeId,
  type: movement.type,
  effectiveDate: toIsoDate(movement.effectiveDate),
  note: movement.note,
});

const listItem = (employee: Employee, assignments: EmployeeAssignment[]): EmployeeListItem => ({
  id: employee.id,
  employeeNumber: employee.employeeNumber,
  firstName: employee.firstName,
  lastName: employee.lastName,
  birthDate: toIsoDate(employee.birthDate),
  residenceCountry: employee.residenceCountry,
  personalEmail: employee.personalEmail,
  corporateEmail: employee.corporateEmail,
  hireDate: toIsoDate(employee.hireDate),
  departureDate: employee.departureDate === null ? null : toIsoDate(employee.departureDate),
  internalCategory: employee.internalCategory,
  dedication: employee.dedication,
  workMode: employee.workMode,
  jobRole: employee.jobRole,
  status: employee.status,
  assignments: assignments.map(assignmentResponse),
});

export const employeesService = {
  async list(query: EmployeeListQuery): Promise<PageResponse<EmployeeListItem>> {
    const { items, total } = await employeesRepository.findPage(query);
    return toPageResponse(items.map(({ employee, assignments }) => listItem(employee, assignments)), total, query);
  },

  async get(id: string): Promise<EmployeeResponse> {
    const employee = await employeesRepository.findById(id);
    if (!employee || employee.deletedAt !== null) throw notFound(id);
    const [assignments, movements] = await Promise.all([
      employeesRepository.findAssignments(id),
      employeesRepository.findMovements(id),
    ]);
    return { ...listItem(employee, assignments), movements: movements.map(movementResponse) };
  },

  async create(request: EmployeeRequest, userId: string): Promise<EmployeeResponse> {
    if (await employeesRepository.existsByPersonalEmail(request.personalEmail)) {
      throw new ConflictError('Ya existe un colaborador con ese correo personal. Si trabajó anteriormente, utiliza el reingreso.', 'personalEmail');
    }
    if (request.corporateEmail && await employeesRepository.existsByCorporateEmail(request.corporateEmail)) {
      throw new ConflictError('Ya existe un colaborador con ese correo corporativo.', 'corporateEmail');
    }
    const employee = await employeesRepository.insert({
      firstName: request.firstName,
      lastName: request.lastName,
      birthDate: toTimestamp(request.birthDate),
      residenceCountry: request.residenceCountry,
      personalEmail: request.personalEmail,
      corporateEmail: request.corporateEmail ?? null,
      hireDate: toTimestamp(request.hireDate),
      departureDate: null,
      internalCategory: request.internalCategory,
      dedication: request.dedication,
      workMode: request.workMode,
      jobRole: request.jobRole,
      status: 'ACTIVE',
      deletedAt: null,
    }, request.initialAssignment ? {
      clientName: request.initialAssignment.clientName,
      projectName: request.initialAssignment.projectName,
      referenceName: request.initialAssignment.referenceName ?? null,
    } : undefined);
    // El esquema existente de employees no tiene un campo para el autor del alta.
    void userId;
    return this.get(employee.id);
  },

  async terminate(id: string, request: EmployeeMovementRequest): Promise<EmployeeResponse> {
    const employee = await employeesRepository.findById(id);
    if (!employee || employee.deletedAt !== null) throw notFound(id);
    if (employee.status !== 'ACTIVE') throw new BusinessRuleError('EMPLOYEE_NOT_ACTIVE', 'Solo puedes registrar el egreso de un colaborador activo.');
    if (request.effectiveDate < toIsoDate(employee.hireDate)) {
      throw new BusinessRuleError('INVALID_TERMINATION_DATE', 'La fecha de egreso no puede ser anterior a la fecha de ingreso.');
    }
    const updated = await employeesRepository.changeStatus(id, 'ACTIVE', 'INACTIVE', 'TERMINATION', request.effectiveDate, request.note ?? null);
    if (!updated) throw new BusinessRuleError('EMPLOYEE_STATUS_CHANGED', 'El estado del colaborador cambió. Actualiza la ficha e inténtalo de nuevo.');
    return this.get(updated.id);
  },

  async rehire(id: string, request: EmployeeMovementRequest): Promise<EmployeeResponse> {
    const employee = await employeesRepository.findById(id);
    if (!employee || employee.deletedAt !== null) throw notFound(id);
    if (employee.status !== 'INACTIVE') throw new BusinessRuleError('EMPLOYEE_NOT_INACTIVE', 'Solo puedes reingresar a un colaborador inactivo.');
    if (employee.departureDate !== null && request.effectiveDate <= toIsoDate(employee.departureDate)) {
      throw new BusinessRuleError('INVALID_REHIRE_DATE', 'La fecha de reingreso tiene que ser posterior a la fecha de egreso.');
    }
    const updated = await employeesRepository.changeStatus(id, 'INACTIVE', 'ACTIVE', 'REHIRE', request.effectiveDate, request.note ?? null);
    if (!updated) throw new BusinessRuleError('EMPLOYEE_STATUS_CHANGED', 'El estado del colaborador cambió. Actualiza la ficha e inténtalo de nuevo.');
    return this.get(updated.id);
  },
};
