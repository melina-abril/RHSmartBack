import type { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { nowTimestamp, withId } from '../../shared/db/db-utils.js';
import { ForbiddenError, UnauthorizedError } from '../../shared/errors/http-errors.js';
import type { QualificationType } from './technical-profile.schemas.js';

export interface TechnicalQualificationDocument {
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

export type TechnicalQualification = TechnicalQualificationDocument & { id: string };
export type NewTechnicalQualification = Omit<TechnicalQualificationDocument, 'companyId' | 'employeeId' | 'createdAt'>;

export const TECHNICAL_QUALIFICATIONS_COLLECTION = { collectionName: 'technicalQualifications' } as const;
export const EMPLOYEES_COLLECTION = { collectionName: 'employees' } as const;

interface EmployeeScope {
  companyId: string;
  employeeId: string;
}

const qualifications = () => db.collection(TECHNICAL_QUALIFICATIONS_COLLECTION.collectionName);

/** Nunca se acepta la empresa ni el legajo enviados por el cliente: ambos se obtienen de su usuario autenticado. */
export const technicalProfileRepository = {
  async resolveScope(userId: string): Promise<EmployeeScope> {
    const user = await db.collection('users').doc(userId).get();
    const userData = user.data();
    const employeeId = userData?.employeeId;
    const companyId = userData?.companyId;
    if (userData?.active !== true || typeof employeeId !== 'string' || !employeeId || typeof companyId !== 'string' || !companyId) {
      throw new UnauthorizedError('Tu sesión no está vinculada a un legajo y una empresa activos.');
    }

    const [employee, company] = await Promise.all([
      db.collection(EMPLOYEES_COLLECTION.collectionName).doc(employeeId).get(),
      db.collection('companies').doc(companyId).get(),
    ]);
    if (!employee.exists || employee.get('companyId') !== companyId) {
      throw new UnauthorizedError('Tu sesión no está vinculada a un legajo de esta empresa.');
    }
    if (!company.exists || company.get('portalEnabled') !== true || company.get('technicalProfileEnabled') === false) {
      throw new ForbiddenError('El perfil técnico no está habilitado para tu empresa.');
    }
    return { employeeId, companyId };
  },

  async findAll(scope: EmployeeScope): Promise<TechnicalQualification[]> {
    // Índice compuesto: companyId ASC, employeeId ASC, obtainedAt DESC.
    const snapshot = await qualifications()
      .where('companyId', '==', scope.companyId)
      .where('employeeId', '==', scope.employeeId)
      .orderBy('obtainedAt', 'desc')
      .get();
    return snapshot.docs.map((doc) => ({ ...(doc.data() as TechnicalQualificationDocument), id: doc.id }));
  },

  async findById(scope: EmployeeScope, id: string): Promise<TechnicalQualification | undefined> {
    const record = withId<TechnicalQualificationDocument>(await qualifications().doc(id).get());
    return record?.companyId === scope.companyId && record.employeeId === scope.employeeId ? record : undefined;
  },

  /** Un solo documento contiene el registro y el archivo: nunca queda uno sin el otro. */
  async insert(scope: EmployeeScope, id: string, data: NewTechnicalQualification): Promise<TechnicalQualification> {
    const document: TechnicalQualificationDocument = {
      ...data,
      companyId: scope.companyId,
      employeeId: scope.employeeId,
      createdAt: nowTimestamp(),
    };
    await qualifications().doc(id).create(document);
    return { ...document, id };
  },
};
