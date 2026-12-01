import { Router } from 'express';
import { parse } from '../../shared/http/validation.js';
import { portalCompanyParamsSchema, portalLoginSchema } from './portal-access.schemas.js';
import { portalAccessService } from './portal-access.service.js';

export const portalAccessRouter = Router();

portalAccessRouter.get('/companies/:id', async (req, res) => {
  const { id } = parse(portalCompanyParamsSchema, req.params);
  res.json(await portalAccessService.getPortalCompany(id));
});

portalAccessRouter.post('/login', async (req, res) => {
  const request = parse(portalLoginSchema, req.body);
  res.json(await portalAccessService.loginToPortal(request));
});
