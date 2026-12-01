import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { portalHomeService } from './portal-home.service.js';

export const portalHomeRouter = Router();

/** GET /api/portal-home: la identidad se obtiene exclusivamente de la sesión. */
portalHomeRouter.get('/', async (_req, res) => {
  res.json(await portalHomeService.get(currentUser(res)));
});
