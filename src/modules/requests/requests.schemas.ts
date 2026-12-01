import { z } from 'zod';
import { pageQuerySchema } from '../../shared/http/page.js';

export const REQUEST_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const requestListQuerySchema = pageQuerySchema.extend({
  section: z.enum(['PENDING', 'HISTORY'], { error: 'Selecciona una sección válida.' }).optional(),
});
export type RequestListQuery = z.output<typeof requestListQuerySchema>;

export interface RequestResponse {
  id: string;
  requestNumber: string;
  type: string;
  submittedAt: string;
  startDate: string;
  endDate: string;
  status: RequestStatus;
  reason: string;
  resolvedAt: string | null;
  resolutionResult: string | null;
  rejectionReason: string | null;
}

export interface RequestFormAccessResponse {
  available: boolean;
  url: string | null;
}
