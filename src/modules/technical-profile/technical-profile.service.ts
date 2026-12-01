import { newId, toIsoDate, toTimestamp } from '../../shared/db/db-utils.js';
import { ForbiddenError, NotFoundError } from '../../shared/errors/http-errors.js';
import { toPageResponse, type PageResponse } from '../../shared/http/page.js';
import { technicalProfileRepository, type Employee, type Qualification } from './technical-profile.repository.js';
import type { QualificationListQuery, QualificationRequest, QualificationResponse } from './technical-profile.schemas.js';

const employeeFor = async (userId: string): Promise<Employee> => {
  const employee = await technicalProfileRepository.findEmployeeByUserId(userId);
  if (!employee || !employee.companyId) {
    throw new ForbiddenError('Tu sesión no está vinculada a un legajo y una empresa.');
  }
  return employee;
};

const toResponse = (qualification: Qualification): QualificationResponse => ({
  id: qualification.id,
  type: qualification.type,
  name: qualification.name,
  institution: qualification.institution,
  obtainedAt: toIsoDate(qualification.obtainedAt),
  documentName: qualification.documentName,
  documentAvailable: qualification.documentData !== null,
});

export const technicalProfileService = {
  async listMyQualifications(userId: string, query: QualificationListQuery): Promise<PageResponse<QualificationResponse>> {
    const employee = await employeeFor(userId);
    const { items, total } = await technicalProfileRepository.findPage(employee, query);
    return toPageResponse(items.map(toResponse), total, query);
  },

  async createMyQualification(userId: string, request: QualificationRequest): Promise<QualificationResponse> {
    const employee = await employeeFor(userId);
    const qualification = await technicalProfileRepository.insert(newId(), {
      companyId: employee.companyId,
      employeeId: employee.id,
      type: request.type,
      name: request.name,
      institution: request.institution,
      obtainedAt: toTimestamp(request.obtainedAt),
      documentName: request.documentName,
      documentContentType: request.documentContentType,
      documentData: Buffer.from(request.documentBase64, 'base64'),
    });
    return toResponse(qualification);
  },

  async getMyQualificationDocument(userId: string, id: string): Promise<{ name: string; contentType: string; data: Buffer }> {
    const employee = await employeeFor(userId);
    const qualification = await technicalProfileRepository.findById(id);
    if (!qualification || qualification.employeeId !== employee.id || qualification.companyId !== employee.companyId ||
        !qualification.documentData || !qualification.documentName || !qualification.documentContentType) {
      throw new NotFoundError('El documento no está disponible.');
    }
    return {
      name: qualification.documentName,
      contentType: qualification.documentContentType,
      data: qualification.documentData,
    };
  },
};
