import type { Query, Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import { countOf, withId } from '../../shared/db/db-utils.js';
import { offsetOf } from '../../shared/http/page.js';
import type { NotificationListQuery, NotificationStatus, NotificationType } from './notifications.schemas.js';

export interface NotificationDocument {
  eventKey: string;
  type: NotificationType;
  recipientEmail: string;
  subject: string;
  status: NotificationStatus;
  scheduledAt: Timestamp;
  sentAt: Timestamp | null;
  error: string | null;
  createdAt: Timestamp;
}
export type Notification = NotificationDocument & { id: string };

export interface NotificationSettingDocument {
  generationEnabled: boolean;
  deliveryEnabled: boolean;
  updatedAt: Timestamp;
  createdAt: Timestamp;
}
export type NotificationSetting = NotificationSettingDocument & { id: string };

export const NOTIFICATIONS_COLLECTION = { collectionName: 'notifications' } as const;
export const NOTIFICATION_SETTINGS_COLLECTION = { collectionName: 'notificationSettings' } as const;

const filtered = (query: NotificationListQuery): Query => {
  let result: Query = db.collection(NOTIFICATIONS_COLLECTION.collectionName);
  if (query.type) result = result.where('type', '==', query.type);
  if (query.status) result = result.where('status', '==', query.status);
  if (query.recipientEmail) result = result.where('recipientEmail', '==', query.recipientEmail.toLowerCase());
  // Los filtros combinados con scheduledAt desc requieren índices compuestos en Firestore.
  return result.orderBy('scheduledAt', 'desc');
};

export const notificationsRepository = {
  async findPage(query: NotificationListQuery): Promise<{ items: Notification[]; total: number }> {
    const base = filtered(query);
    const [snapshot, total] = await Promise.all([
      base.offset(offsetOf(query)).limit(query.size).get(),
      countOf(base),
    ]);
    return {
      items: snapshot.docs.map((doc) => ({ ...(doc.data() as NotificationDocument), id: doc.id })),
      total,
    };
  },

  async findAutomaticDeliverySetting(): Promise<NotificationSetting | undefined> {
    const snapshot = await db.collection(NOTIFICATION_SETTINGS_COLLECTION.collectionName).doc('automatic-delivery').get();
    return withId<NotificationSettingDocument>(snapshot);
  },
};
