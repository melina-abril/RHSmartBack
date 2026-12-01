import { z } from 'zod';
import { pageQuerySchema } from '../../shared/http/page.js';

export const NOTIFICATION_TYPES = [
  'BENEFIT_EXPIRY',
  'BIRTHDAY_GREETING',
  'BIRTHDAY_BENEFIT_REMINDER',
  'MONTHLY_CLOSE_SUMMARY',
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const NOTIFICATION_STATUSES = ['SCHEDULED', 'SENT', 'FAILED'] as const;
export type NotificationStatus = (typeof NOTIFICATION_STATUSES)[number];

export const notificationListQuerySchema = pageQuerySchema.extend({
  type: z.enum(NOTIFICATION_TYPES, { error: 'Elige un tipo válido.' }).optional(),
  status: z.enum(NOTIFICATION_STATUSES, { error: 'Elige un estado válido.' }).optional(),
  recipientEmail: z.email({ error: 'Ingresa un correo válido.' }).optional(),
});
export type NotificationListQuery = z.output<typeof notificationListQuerySchema>;

export interface NotificationResponse {
  id: string;
  eventKey: string;
  type: NotificationType;
  recipientEmail: string;
  subject: string;
  status: NotificationStatus;
  scheduledAt: string;
  sentAt: string | null;
  error: string | null;
  createdAt: string;
}

export interface AutomaticDeliveryStatusResponse {
  generationEnabled: boolean;
  deliveryEnabled: boolean;
  active: boolean;
}
