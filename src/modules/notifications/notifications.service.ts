import { toIsoDateTime } from '../../shared/db/db-utils.js';
import { BusinessRuleError } from '../../shared/errors/http-errors.js';
import { toPageResponse, type PageResponse } from '../../shared/http/page.js';
import { notificationsRepository, type Notification } from './notifications.repository.js';
import type {
  AutomaticDeliveryStatusResponse,
  NotificationListQuery,
  NotificationResponse,
} from './notifications.schemas.js';

const toResponse = (notification: Notification): NotificationResponse => ({
  id: notification.id,
  eventKey: notification.eventKey,
  type: notification.type,
  recipientEmail: notification.recipientEmail,
  subject: notification.subject,
  status: notification.status,
  scheduledAt: toIsoDateTime(notification.scheduledAt),
  sentAt: notification.sentAt === null ? null : toIsoDateTime(notification.sentAt),
  error: notification.error,
  createdAt: toIsoDateTime(notification.createdAt),
});

export const notificationsService = {
  async list(query: NotificationListQuery): Promise<PageResponse<NotificationResponse>> {
    const { items, total } = await notificationsRepository.findPage(query);
    return toPageResponse(items.map(toResponse), total, query);
  },

  async getAutomaticDeliveryStatus(): Promise<AutomaticDeliveryStatusResponse> {
    const setting = await notificationsRepository.findAutomaticDeliverySetting();
    if (!setting || typeof setting.generationEnabled !== 'boolean' || typeof setting.deliveryEnabled !== 'boolean') {
      throw new BusinessRuleError(
        'AUTOMATIC_DELIVERY_UNVERIFIED',
        'No se pudo verificar el estado de los envíos automáticos. Intenta nuevamente.',
      );
    }
    return {
      generationEnabled: setting.generationEnabled,
      deliveryEnabled: setting.deliveryEnabled,
      active: setting.generationEnabled && setting.deliveryEnabled,
    };
  },
};
