import type { Query, Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { countOf, nowTimestamp, withId } from '../../shared/db/db-utils.js';
import { offsetOf } from '../../shared/http/page.js';
import type { AssignmentAction, AssignmentStatus, CatalogQuery, ProjectQuery, AssignmentQuery } from './clients-projects-assignments.schemas.js';

export interface ClientDocument { name: string; active: boolean; createdAt: Timestamp }
export type Client = ClientDocument & { id: string };
export interface ClientCountryDocument { clientId: string; countryCode: string; countryName: string; active: boolean; createdAt: Timestamp }
export type ClientCountry = ClientCountryDocument & { id: string };
export interface ProjectDocument { clientId: string; name: string; active: boolean; createdAt: Timestamp }
export type Project = ProjectDocument & { id: string };
export interface ProjectCountryDocument { projectId: string; clientCountryId: string; createdAt: Timestamp }
export type ProjectCountry = ProjectCountryDocument & { id: string };
export interface ProjectContactDocument { projectId: string; name: string; email: string; active: boolean; createdAt: Timestamp }
export type ProjectContact = ProjectContactDocument & { id: string };
export interface AssignmentSnapshotDocument {
  clientId: string; clientCountryId: string; projectId: string; projectCountryId: string;
  projectContactId: string | null; clientName: string; countryName: string;
  projectName: string; projectContactName: string | null; role: string;
  startDate: Timestamp; endDate: Timestamp | null; status: AssignmentStatus;
}
export interface AssignmentDocument extends AssignmentSnapshotDocument {
  employeeId: string; createdById: string; updatedById: string;
  createdAt: Timestamp; updatedAt: Timestamp;
}
export type Assignment = AssignmentDocument & { id: string };
export interface AssignmentChangeDocument {
  assignmentId: string; employeeId: string; actorId: string; action: AssignmentAction;
  occurredAt: Timestamp; createdAt: Timestamp;
  before: AssignmentSnapshotDocument | null; after: AssignmentSnapshotDocument;
}
export type AssignmentChange = AssignmentChangeDocument & { id: string };

export const CLIENTS_COLLECTION = { collectionName: 'clients' } as const;
export const CLIENT_COUNTRIES_COLLECTION = { collectionName: 'clientCountries' } as const;
export const PROJECTS_COLLECTION = { collectionName: 'projects' } as const;
export const PROJECT_COUNTRIES_COLLECTION = { collectionName: 'projectCountries' } as const;
export const PROJECT_CONTACTS_COLLECTION = { collectionName: 'projectContacts' } as const;
export const ASSIGNMENTS_COLLECTION = { collectionName: 'assignments' } as const;
export const ASSIGNMENT_CHANGES_COLLECTION = { collectionName: 'assignmentChanges' } as const;
const clients = () => db.collection(CLIENTS_COLLECTION.collectionName);
const countries = () => db.collection(CLIENT_COUNTRIES_COLLECTION.collectionName);
const projects = () => db.collection(PROJECTS_COLLECTION.collectionName);
const projectCountries = () => db.collection(PROJECT_COUNTRIES_COLLECTION.collectionName);
const contacts = () => db.collection(PROJECT_CONTACTS_COLLECTION.collectionName);
const assignments = () => db.collection(ASSIGNMENTS_COLLECTION.collectionName);
const changes = () => db.collection(ASSIGNMENT_CHANGES_COLLECTION.collectionName);

async function page<T>(base: Query, query: { page: number; size: number }): Promise<{ items: T[]; total: number }> {
  const [snapshot, total] = await Promise.all([base.offset(offsetOf(query)).limit(query.size).get(), countOf(base)]);
  return { items: snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }) as T), total };
}

export const clientsProjectsAssignmentsRepository = {
  async findClients(query: CatalogQuery): Promise<{ items: Client[]; total: number }> {
    let base: Query = clients();
    if (query.active !== undefined) base = base.where('active', '==', query.active === 'true');
    return page<Client>(base.orderBy('name'), query);
  },
  async findClient(id: string): Promise<Client | undefined> {
    return withId<ClientDocument>(await clients().doc(id).get());
  },
  async findCountries(clientId: string, query: CatalogQuery): Promise<{ items: ClientCountry[]; total: number }> {
    // Índice compuesto: clientId, active (si se filtra), countryName.
    let base: Query = countries().where('clientId', '==', clientId);
    if (query.active !== undefined) base = base.where('active', '==', query.active === 'true');
    return page<ClientCountry>(base.orderBy('countryName'), query);
  },
  async findCountry(id: string): Promise<ClientCountry | undefined> {
    return withId<ClientCountryDocument>(await countries().doc(id).get());
  },
  async findProjects(clientId: string, query: ProjectQuery): Promise<{ items: Project[]; total: number }> {
    // Índice compuesto: clientId, active (si se filtra), name.
    let base: Query = projects().where('clientId', '==', clientId);
    if (query.active !== undefined) base = base.where('active', '==', query.active === 'true');
    const result = await page<Project>(base.orderBy('name'), query.countryId ? { page: 0, size: 100 } : query);
    if (!query.countryId) return result;
    const allowed = await projectCountries().where('clientCountryId', '==', query.countryId).get();
    const ids = new Set(allowed.docs.map((doc) => (doc.data() as ProjectCountryDocument).projectId));
    const items = result.items.filter((project) => ids.has(project.id));
    return { items: items.slice(offsetOf(query), offsetOf(query) + query.size), total: items.length };
  },
  async findProject(id: string): Promise<Project | undefined> {
    return withId<ProjectDocument>(await projects().doc(id).get());
  },
  async findProjectCountry(id: string): Promise<ProjectCountry | undefined> {
    return withId<ProjectCountryDocument>(await projectCountries().doc(id).get());
  },
  async findContacts(projectId: string, query: CatalogQuery): Promise<{ items: ProjectContact[]; total: number }> {
    // Índice compuesto: projectId, active (si se filtra), name.
    let base: Query = contacts().where('projectId', '==', projectId);
    if (query.active !== undefined) base = base.where('active', '==', query.active === 'true');
    return page<ProjectContact>(base.orderBy('name'), query);
  },
  async findContact(id: string): Promise<ProjectContact | undefined> {
    return withId<ProjectContactDocument>(await contacts().doc(id).get());
  },
  async findEmployee(id: string): Promise<Record<string, unknown> | undefined> {
    const snapshot = await db.collection('employees').doc(id).get();
    return snapshot.exists ? snapshot.data() : undefined;
  },
  async findAssignments(employeeId: string, query: AssignmentQuery): Promise<{ items: Assignment[]; total: number }> {
    // Índice compuesto: employeeId, status (si se filtra), updatedAt DESC.
    let base: Query = assignments().where('employeeId', '==', employeeId);
    if (query.status) base = base.where('status', '==', query.status);
    return page<Assignment>(base.orderBy('updatedAt', 'desc'), query);
  },
  async findAssignment(id: string): Promise<Assignment | undefined> {
    return withId<AssignmentDocument>(await assignments().doc(id).get());
  },
  async findChanges(assignmentId: string, query: AssignmentQuery): Promise<{ items: AssignmentChange[]; total: number }> {
    // Índice compuesto: assignmentId, occurredAt DESC.
    return page<AssignmentChange>(changes().where('assignmentId', '==', assignmentId).orderBy('occurredAt', 'desc'), query);
  },
  async existsActiveDuplicate(employeeId: string, projectId: string, clientCountryId: string, exceptId?: string): Promise<boolean> {
    // Índice compuesto: employeeId, projectId, clientCountryId, status.
    const snapshot = await assignments().where('employeeId', '==', employeeId).where('projectId', '==', projectId)
      .where('clientCountryId', '==', clientCountryId).where('status', '==', 'ACTIVE').get();
    return snapshot.docs.some((doc) => doc.id !== exceptId);
  },
  async insert(id: string, changeId: string, document: AssignmentDocument, actorId: string): Promise<Assignment> {
    const batch = db.batch();
    batch.create(assignments().doc(id), document);
    batch.create(changes().doc(changeId), {
      assignmentId: id, employeeId: document.employeeId, actorId, action: 'CREATED',
      occurredAt: document.createdAt, createdAt: document.createdAt, before: null,
      after: snapshotOf(document),
    } satisfies AssignmentChangeDocument);
    await batch.commit();
    return { ...document, id };
  },
  async update(id: string, changeId: string, document: AssignmentDocument, actorId: string, action: 'UPDATED' | 'FINISHED'): Promise<Assignment | undefined> {
    const ref = assignments().doc(id);
    const updated = await db.runTransaction(async (trx) => {
      const current = await trx.get(ref);
      if (!current.exists) return false;
      const before = snapshotOf(current.data() as AssignmentDocument);
      const timestamp = nowTimestamp();
      trx.update(ref, { ...document, updatedAt: timestamp, updatedById: actorId });
      trx.create(changes().doc(changeId), {
        assignmentId: id, employeeId: document.employeeId, actorId, action,
        occurredAt: timestamp, createdAt: timestamp, before, after: snapshotOf(document),
      } satisfies AssignmentChangeDocument);
      return true;
    });
    return updated ? this.findAssignment(id) : undefined;
  },
};

function snapshotOf(value: AssignmentDocument): AssignmentSnapshotDocument {
  return {
    clientId: value.clientId, clientCountryId: value.clientCountryId,
    projectId: value.projectId, projectCountryId: value.projectCountryId,
    projectContactId: value.projectContactId, clientName: value.clientName,
    countryName: value.countryName, projectName: value.projectName,
    projectContactName: value.projectContactName, role: value.role,
    startDate: value.startDate, endDate: value.endDate, status: value.status,
  };
}
