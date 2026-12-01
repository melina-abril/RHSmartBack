import { Router } from 'express';
import { requireRole } from '../../shared/auth/require-session.js';
import { parse } from '../../shared/http/validation.js';
import { notificationListQuerySchema } from './notifications.schemas.js';
import { notificationsService } from './notifications.service.js';

export const notificationsRouter = Router();

notificationsRouter.get('/', requireRole('ADMIN'), async (req, res) => {
  res.json(await notificationsService.list(parse(notificationListQuerySchema, req.query)));
});

notificationsRouter.get('/automatic-delivery', requireRole('ADMIN'), async (_req, res) => {
  res.json(await notificationsService.getAutomaticDeliveryStatus());
});
