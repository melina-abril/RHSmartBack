import { Router } from 'express';
import { dashboardService } from './dashboard.service.js';

export const dashboardRouter = Router();

/** GET /api/dashboard/summary */
dashboardRouter.get('/summary', async (_req, res) => {
  res.json(await dashboardService.getSummary());
});
