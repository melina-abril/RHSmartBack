import { z } from 'zod';

export const QUALIFICATION_TYPES = ['COURSE', 'CERTIFICATION', 'DEGREE'] as const;
export type QualificationType = (typeof QUALIFICATION_TYPES)[number];

const obtainedAtSchema = z.string({ error: 'Completa este campo.' }).refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value && value <= new Date().toISOString().slice(0, 10);
}, 'Ingresa una fecha de obtención válida.');

export const qualificationRequestSchema = z.object({
  type: z.enum(QUALIFICATION_TYPES, { error: 'Selecciona un tipo de formación válido.' }),
  name: z.string({ error: 'Completa este campo.' }).trim().min(1, 'Completa este campo.').max(200),
  institution: z.string({ error: 'Completa este campo.' }).trim().min(1, 'Completa este campo.').max(200),
  obtainedAt: obtainedAtSchema,
  document: z.object({
    name: z.string({ error: 'Completa este campo.' }).trim().min(1, 'Completa este campo.').max(255),
    contentType: z.enum(['application/pdf', 'image/jpeg', 'image/png'], { error: 'Adjunta un archivo PDF, JPG o PNG.' }),
    base64: z.string({ error: 'Completa este campo.' }).min(1, 'Completa este campo.'),
  }, { error: 'Completa este campo.' }),
});
export type QualificationRequest = z.output<typeof qualificationRequestSchema>;

export interface QualificationResponse {
  id: string;
  type: QualificationType;
  name: string;
  institution: string;
  obtainedAt: string;
  documentName: string | null;
  documentContentType: string | null;
}

export interface QualificationListResponse {
  items: QualificationResponse[];
  totalItems: number;
}
