import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { parse } from '../../shared/http/validation.js';
import { portalSummaryQuerySchema } from './portal-home.schemas.js';
import { portalHomeService } from './portal-home.service.js';

export const portalHomeRouter = Router();

/** GET /api/portal-home/summary: no admite identificadores elegidos por el cliente. */
portalHomeRouter.get('/summary', async (req, res) => {
  parse(portalSummaryQuerySchema, req.query);
  res.json(await portalHomeService.getSummary(currentUser(res)));
});
