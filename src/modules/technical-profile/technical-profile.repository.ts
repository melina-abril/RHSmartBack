import type { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { countOf, nowTimestamp, withId } from '../../shared/db/db-utils.js';
import { offsetOf } from '../../shared/http/page.js';
import type { QualificationListQuery, QualificationType } from './technical-profile.schemas.js';

export interface EmployeeDocument {
  userId: string;
  companyId: string;
}
export type Employee = EmployeeDocument & { id: string };

export interface QualificationDocument {
  companyId: string;
  employeeId: string;
  type: QualificationType;
  name: string;
  institution: string;
  obtainedAt: Timestamp;
  documentName: string | null;
  documentContentType: string | null;
  documentData: Buffer | null;
  createdAt: Timestamp;
}
export type Qualification = QualificationDocument & { id: string };
export type NewQualification = Omit<QualificationDocument, 'createdAt'>;

export const EMPLOYEES_COLLECTION = { collectionName: 'employees' } as const;
export const TECHNICAL_QUALIFICATIONS_COLLECTION = { collectionName: 'technicalQualifications' } as const;
const qualifications = () => db.collection(TECHNICAL_QUALIFICATIONS_COLLECTION.collectionName);

export const technicalProfileRepository = {
  async findEmployeeByUserId(userId: string): Promise<Employee | undefined> {
    const snapshot = await db.collection(EMPLOYEES_COLLECTION.collectionName).where('userId', '==', userId).limit(1).get();
    const first = snapshot.docs[0];
    return first ? withId<EmployeeDocument>(first) : undefined;
  },

  async findPage(employee: Employee, query: QualificationListQuery): Promise<{ items: Qualification[]; total: number }> {
    // Índice compuesto: companyId ASC, employeeId ASC, obtainedAt DESC.
    const base = qualifications()
      .where('companyId', '==', employee.companyId)
      .where('employeeId', '==', employee.id)
      .orderBy('obtainedAt', 'desc');
    const [snapshot, total] = await Promise.all([
      base.offset(offsetOf(query)).limit(query.size).get(),
      countOf(base),
    ]);
    return {
      items: snapshot.docs.map((doc) => ({ ...(doc.data() as QualificationDocument), id: doc.id })),
      total,
    };
  },

  async findById(id: string): Promise<Qualification | undefined> {
    return withId<QualificationDocument>(await qualifications().doc(id).get());
  },

  async insert(id: string, input: NewQualification): Promise<Qualification> {
    const document: QualificationDocument = { ...input, createdAt: nowTimestamp() };
    // Documento y archivo se crean en una única escritura: nunca queda un registro sin su archivo.
    await qualifications().doc(id).create(document);
    return { ...document, id };
  },
};
