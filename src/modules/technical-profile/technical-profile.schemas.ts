import { z } from 'zod';
import { pageQuerySchema } from '../../shared/http/page.js';

export const QUALIFICATION_TYPES = ['COURSE', 'CERTIFICATION', 'DEGREE'] as const;
export type QualificationType = (typeof QUALIFICATION_TYPES)[number];

const validDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value && value <= new Date().toISOString().slice(0, 10);
};

const supportedDocument = (contentType: string, name: string, data: Buffer): boolean => {
  const lowerName = name.toLowerCase();
  if (contentType === 'application/pdf') {
    return lowerName.endsWith('.pdf') && data.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (contentType === 'image/png') {
    return lowerName.endsWith('.png') && data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'));
  }
  if (contentType === 'image/jpeg') {
    return /\.jpe?g$/.test(lowerName) && data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  }
  return false;
};

export const qualificationRequestSchema = z.object({
  type: z.enum(QUALIFICATION_TYPES, { error: 'Selecciona un tipo de formación válido.' }),
  name: z.string({ error: 'Completa este campo.' }).trim().min(1, 'Completa este campo.').max(200, 'Usa hasta 200 caracteres.'),
  institution: z.string({ error: 'Completa este campo.' }).trim().min(1, 'Completa este campo.').max(200, 'Usa hasta 200 caracteres.'),
  obtainedAt: z.string({ error: 'Completa este campo.' }).refine(validDate, 'Ingresa una fecha de obtención válida.'),
  documentName: z.string({ error: 'Completa este campo.' }).trim().min(1, 'Completa este campo.').max(200, 'Usa hasta 200 caracteres.'),
  documentContentType: z.string({ error: 'Completa este campo.' }).min(1, 'Completa este campo.'),
  documentBase64: z.string({ error: 'Completa este campo.' }).min(1, 'Completa este campo.'),
}).superRefine((value, context) => {
  const encoded = value.documentBase64;
  if (encoded.length > 940_000 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded)) {
    context.addIssue({ code: 'custom', path: ['documentBase64'], message: 'Adjunta un archivo PDF, JPG o PNG de hasta 700 KB.' });
    return;
  }
  const data = Buffer.from(encoded, 'base64');
  if (data.length === 0 || data.length > 700_000 || !supportedDocument(value.documentContentType, value.documentName, data)) {
    context.addIssue({ code: 'custom', path: ['documentBase64'], message: 'Adjunta un archivo PDF, JPG o PNG de hasta 700 KB.' });
  }
});

export type QualificationRequest = z.output<typeof qualificationRequestSchema>;
export const qualificationListQuerySchema = pageQuerySchema;
export type QualificationListQuery = z.output<typeof qualificationListQuerySchema>;

export interface QualificationResponse {
  id: string;
  type: QualificationType;
  name: string;
  institution: string;
  obtainedAt: string;
  documentName: string | null;
  documentAvailable: boolean;
}
