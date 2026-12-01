import type { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { createWithNextCode, newId, nowTimestamp, toTimestamp, withId } from '../../shared/db/db-utils.js';
import type { EmployeeCategory, EmployeeDedication, EmployeeListQuery, EmployeeMovementType, EmployeeStatus, EmployeeWorkMode } from './employees.schemas.js';

/** Campos de las colecciones existentes; el id es el identificador del documento. */
export interface EmployeeDocument {
  employeeNumber: string;
  firstName: string;
  lastName: string;
  birthDate: Timestamp;
  residenceCountry: string;
  personalEmail: string;
  corporateEmail: string | null;
  hireDate: Timestamp;
  departureDate: Timestamp | null;
  internalCategory: EmployeeCategory;
  dedication: EmployeeDedication;
  workMode: EmployeeWorkMode;
  jobRole: string;
  status: EmployeeStatus;
  deletedAt: Timestamp | null;
  createdAt: Timestamp;
}
export type Employee = EmployeeDocument & { id: string };

export interface EmployeeAssignmentDocument {
  employeeId: string;
  clientName: string;
  projectName: string;
  referenceName: string | null;
  startDate: Timestamp;
  endDate: Timestamp | null;
  createdAt: Timestamp;
}
export type EmployeeAssignment = EmployeeAssignmentDocument & { id: string };

export interface EmployeeMovementDocument {
  employeeId: string;
  type: EmployeeMovementType;
  effectiveDate: Timestamp;
  note: string | null;
  createdAt: Timestamp;
}
export type EmployeeMovement = EmployeeMovementDocument & { id: string };

export const EMPLOYEES_COLLECTION = { collectionName: 'employees' } as const;
export const EMPLOYEE_ASSIGNMENTS_COLLECTION = { collectionName: 'employeeAssignments' } as const;
export const EMPLOYEE_MOVEMENTS_COLLECTION = { collectionName: 'employeeMovements' } as const;

const employees = () => db.collection(EMPLOYEES_COLLECTION.collectionName);
const assignments = () => db.collection(EMPLOYEE_ASSIGNMENTS_COLLECTION.collectionName);
const movements = () => db.collection(EMPLOYEE_MOVEMENTS_COLLECTION.collectionName);

const matches = (value: string, search: string): boolean => value.toLocaleLowerCase().includes(search.toLocaleLowerCase());

export const employeesRepository = {
  async findPage(query: EmployeeListQuery): Promise<{ items: { employee: Employee; assignments: EmployeeAssignment[] }[]; total: number }> {
    // Los documentos existentes no tienen un campo de búsqueda normalizado. Firestore no ofrece
    // búsquedas parciales sin distinguir mayúsculas: se filtra antes de paginar para no perder coincidencias.
    // No se agrega un campo nuevo que los documentos cargados por la capa database no tengan.
    const [employeeSnapshot, assignmentSnapshot] = await Promise.all([
      employees().get(),
      assignments().get(),
    ]);
    const allAssignments = assignmentSnapshot.docs.map((doc) => ({ ...(doc.data() as EmployeeAssignmentDocument), id: doc.id }));
    const search = query.search?.trim() ?? '';
    const results = employeeSnapshot.docs
      .map((doc) => ({ ...(doc.data() as EmployeeDocument), id: doc.id }))
      .filter((employee) => employee.deletedAt === null)
      .filter((employee) => !query.status || employee.status === query.status)
      .filter((employee) => !query.category || employee.internalCategory === query.category)
      .filter((employee) => !search || matches(`${employee.firstName} ${employee.lastName}`, search) || matches(employee.employeeNumber, search))
      .map((employee) => ({ employee, assignments: allAssignments.filter((assignment) => assignment.employeeId === employee.id) }))
      .filter(({ assignments: employeeAssignments }) => !query.client || employeeAssignments.some((assignment) => matches(assignment.clientName, query.client ?? '')))
      .filter(({ assignments: employeeAssignments }) => !query.project || employeeAssignments.some((assignment) => matches(assignment.projectName, query.project ?? '')))
      .sort((a, b) => a.employee.employeeNumber.localeCompare(b.employee.employeeNumber));
    return { items: results.slice(query.page * query.size, (query.page + 1) * query.size), total: results.length };
  },

  async findById(id: string): Promise<Employee | undefined> {
    return withId<EmployeeDocument>(await employees().doc(id).get());
  },

  async findAssignments(employeeId: string): Promise<EmployeeAssignment[]> {
    const snapshot = await assignments().where('employeeId', '==', employeeId).get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as EmployeeAssignmentDocument), id: doc.id }))
      .sort((a, b) => a.startDate.toMillis() - b.startDate.toMillis());
  },

  async findMovements(employeeId: string): Promise<EmployeeMovement[]> {
    const snapshot = await movements().where('employeeId', '==', employeeId).get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as EmployeeMovementDocument), id: doc.id }))
      .sort((a, b) => a.effectiveDate.toMillis() - b.effectiveDate.toMillis());
  },

  async existsByPersonalEmail(email: string): Promise<boolean> {
    const snapshot = await employees().where('personalEmail', '==', email).limit(1).get();
    return !snapshot.empty;
  },

  async existsByCorporateEmail(email: string): Promise<boolean> {
    const snapshot = await employees().where('corporateEmail', '==', email).limit(1).get();
    return !snapshot.empty;
  },

  async insert(document: Omit<EmployeeDocument, 'employeeNumber' | 'createdAt'>, initialAssignment?: { clientName: string; projectName: string; referenceName: string | null }): Promise<Employee> {
    let createdCode: string | undefined;
    await createWithNextCode(EMPLOYEES_COLLECTION.collectionName, 'E-', (code) => {
      createdCode = code;
      return { ...document, employeeNumber: code, createdAt: nowTimestamp() };
    });
    if (createdCode === undefined) throw new Error('No se pudo generar el legajo del colaborador.');
    if (initialAssignment) {
      const assignment: EmployeeAssignmentDocument = {
        employeeId: createdCode,
        clientName: initialAssignment.clientName,
        projectName: initialAssignment.projectName,
        referenceName: initialAssignment.referenceName,
        startDate: document.hireDate,
        endDate: null,
        createdAt: nowTimestamp(),
      };
      await assignments().doc(newId()).create(assignment);
    }
    const created = await this.findById(createdCode);
    if (!created) throw new Error('No se pudo consultar el colaborador creado.');
    return created;
  },

  /** Cambia el estado y agrega el movimiento en una misma transacción. */
  async changeStatus(id: string, expectedStatus: EmployeeStatus, status: EmployeeStatus, type: EmployeeMovementType, effectiveDate: string, note: string | null): Promise<Employee | undefined> {
    const employeeRef = employees().doc(id);
    const movementRef = movements().doc(newId());
    const changed = await db.runTransaction(async (trx): Promise<boolean> => {
      const snapshot = await trx.get(employeeRef);
      if (!snapshot.exists || (snapshot.data() as EmployeeDocument).status !== expectedStatus) return false;
      const date = toTimestamp(effectiveDate);
      const movement: EmployeeMovementDocument = { employeeId: id, type, effectiveDate: date, note, createdAt: nowTimestamp() };
      trx.update(employeeRef, status === 'INACTIVE'
        ? { status, departureDate: date }
        : { status, hireDate: date, departureDate: null });
      trx.create(movementRef, movement);
      return true;
    });
    return changed ? this.findById(id) : undefined;
  },
};
