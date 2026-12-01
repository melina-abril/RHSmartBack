import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { idParamSchema, parse } from '../../shared/http/validation.js';
import { requestListQuerySchema } from './requests.schemas.js';
import { requestsService } from './requests.service.js';

export const requestsRouter = Router();

requestsRouter.get('/', async (req, res) => {
  const query = parse(requestListQuerySchema, req.query);
  res.json(await requestsService.listMyRequests(currentUser(res).id, query));
});

requestsRouter.get('/form-access', async (_req, res) => {
  res.json(await requestsService.getRequestFormAccess(currentUser(res).id));
});

requestsRouter.get('/:id', async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  res.json(await requestsService.getMyRequest(currentUser(res).id, id));
});
