import { z } from 'zod';
import { pageQuerySchema } from '../../shared/http/page.js';

export const REQUEST_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_TYPES = ['VACATION', 'PERSONAL_LEAVE'] as const;
export type RequestType = (typeof REQUEST_TYPES)[number];

export const requestListQuerySchema = pageQuerySchema;
export type RequestListQuery = z.output<typeof requestListQuerySchema>;

export interface RequestResponse {
  id: string;
  requestNumber: string;
  type: RequestType;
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
  authorized: true;
}
