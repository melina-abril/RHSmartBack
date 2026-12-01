import { z } from 'zod';
import { pageQuerySchema } from '../../shared/http/page.js';

export const IMPORT_CATEGORIES = ['EMPLOYEES', 'REMUNERATIONS', 'CLIENTS', 'PROJECTS', 'ASSIGNMENTS'] as const;
export type ImportCategory = (typeof IMPORT_CATEGORIES)[number];
export const IMPORT_STATUSES = ['PREVIEW', 'PARTIAL', 'COMPLETED'] as const;
export type ImportStatus = (typeof IMPORT_STATUSES)[number];
export const IMPORT_DECISIONS = ['IMPORT', 'UPDATE', 'SKIP'] as const;
export type ImportDecision = (typeof IMPORT_DECISIONS)[number];
export const IMPORT_RESULTS = ['PENDING', 'IMPORTED', 'UPDATED', 'SKIPPED', 'NEEDS_CORRECTION'] as const;
export type ImportResult = (typeof IMPORT_RESULTS)[number];

const categorySchema = z.enum(IMPORT_CATEGORIES, { error: 'Selecciona un tipo de información válido.' });

export const templateParamSchema = z.object({ category: categorySchema });
export const importJobParamSchema = z.object({ id: z.string().trim().min(1, 'Indica el identificador del trabajo.') });

export const previewRequestSchema = z.object({
  category: categorySchema,
  source: z.enum(['TEMPLATE', 'OWN_FILE'], { error: 'Selecciona el origen del archivo.' }),
  fileName: z.string().trim().min(1, 'Indica el nombre del archivo.').max(255),
  scope: z.literal('COMPANY', { error: 'Solo se admite el alcance de toda la empresa.' }),
  columnMapping: z.record(z.string().min(1), z.string().min(1)),
  rows: z.array(z.record(z.string(), z.union([z.string(), z.number(), z.null()]))).min(1, 'El archivo no contiene filas.').max(500, 'Importa como máximo 500 filas por trabajo.'),
});
export type PreviewRequest = z.output<typeof previewRequestSchema>;

export const executeRequestSchema = z.object({
  decisions: z.array(z.object({
    recordId: z.string().trim().min(1),
    decision: z.enum(IMPORT_DECISIONS),
  })).max(500),
});
export type ExecuteRequest = z.output<typeof executeRequestSchema>;

export const importJobListQuerySchema = pageQuerySchema.extend({
  category: categorySchema.optional(),
  status: z.enum(IMPORT_STATUSES).optional(),
});
export type ImportJobListQuery = z.output<typeof importJobListQuerySchema>;
export const importRecordListQuerySchema = pageQuerySchema;
export type ImportRecordListQuery = z.output<typeof importRecordListQuerySchema>;

export interface ImportFieldResponse {
  name: string;
  required: boolean;
}
export interface ImportTemplateResponse {
  category: ImportCategory;
  fields: ImportFieldResponse[];
  columns: string[];
}
export interface ImportTotals {
  imported: number;
  updated: number;
  skipped: number;
  needsCorrection: number;
}
export interface ImportIssue {
  field: string;
  code: string;
  message: string;
}
export interface ImportDifference {
  previous: string | null;
  incoming: string | null;
}
export interface ImportJobResponse {
  id: string;
  category: ImportCategory;
  source: 'TEMPLATE' | 'OWN_FILE';
  fileName: string;
  operatorEmail: string;
  scope: 'COMPANY';
  status: ImportStatus;
  columnMapping: Record<string, string>;
  totals: ImportTotals;
  processedAt: string | null;
  createdAt: string;
}
export interface ImportRecordResponse {
  id: string;
  importJobId: string;
  rowNumber: number;
  sourceKey: string;
  decision: ImportDecision | null;
  result: ImportResult;
  issues: ImportIssue[];
  differences: Record<string, ImportDifference> | null;
}
