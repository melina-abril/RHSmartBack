import { Timestamp } from 'firebase-admin/firestore';
import { newId } from '../../shared/db/db-utils.js';
import { NotFoundError, ValidationError } from '../../shared/errors/http-errors.js';
import { technicalProfileRepository, type TechnicalQualification } from './technical-profile.repository.js';
import type { QualificationListResponse, QualificationRequest, QualificationResponse } from './technical-profile.schemas.js';

const toResponse = (record: TechnicalQualification): QualificationResponse => ({
  id: record.id,
  type: record.type,
  name: record.name,
  institution: record.institution,
  obtainedAt: record.obtainedAt.toDate().toISOString().slice(0, 10),
  documentName: record.documentName,
  documentContentType: record.documentContentType,
});

const supportedDocument = (bytes: Buffer, contentType: string): boolean => {
  if (contentType === 'application/pdf') return bytes.subarray(0, 5).toString('ascii') === '%PDF-';
  if (contentType === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  return contentType === 'image/png' && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
};

export interface QualificationDocumentDownload {
  name: string;
  contentType: string;
  data: Buffer;
}

export const technicalProfileService = {
  async listMyQualifications(userId: string): Promise<QualificationListResponse> {
    const scope = await technicalProfileRepository.resolveScope(userId);
    const records = await technicalProfileRepository.findAll(scope);
    return { items: records.map(toResponse), totalItems: records.length };
  },

  async createMyQualification(request: QualificationRequest, userId: string): Promise<QualificationResponse> {
    const base64 = request.document.base64;
    if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64)) {
      throw new ValidationError({ document: ['Adjunta un archivo PDF, JPG o PNG.'] });
    }
    const bytes = Buffer.from(base64, 'base64');
    if (bytes.length === 0 || bytes.length > 5 * 1024 * 1024 || !supportedDocument(bytes, request.document.contentType)) {
      throw new ValidationError({ document: ['Adjunta un archivo PDF, JPG o PNG de hasta 5 MB.'] });
    }
    const extension = request.document.name.toLowerCase();
    const matchesExtension = request.document.contentType === 'application/pdf'
      ? extension.endsWith('.pdf')
      : request.document.contentType === 'image/jpeg'
        ? extension.endsWith('.jpg') || extension.endsWith('.jpeg')
        : extension.endsWith('.png');
    if (!matchesExtension) throw new ValidationError({ document: ['Adjunta un archivo PDF, JPG o PNG.'] });

    const scope = await technicalProfileRepository.resolveScope(userId);
    const record = await technicalProfileRepository.insert(scope, newId(), {
      type: request.type,
      name: request.name,
      institution: request.institution,
      obtainedAt: Timestamp.fromDate(new Date(`${request.obtainedAt}T00:00:00.000Z`)),
      documentName: request.document.name,
      documentContentType: request.document.contentType,
      documentData: bytes,
    });
    return toResponse(record);
  },

  async getMyQualificationDocument(id: string, userId: string): Promise<QualificationDocumentDownload> {
    const scope = await technicalProfileRepository.resolveScope(userId);
    const record = await technicalProfileRepository.findById(scope, id);
    if (!record || !record.documentData || !record.documentName || !record.documentContentType) {
      throw new NotFoundError('El documento no está disponible.');
    }
    return {
      name: record.documentName,
      contentType: record.documentContentType,
      data: Buffer.from(record.documentData),
    };
  },
};
