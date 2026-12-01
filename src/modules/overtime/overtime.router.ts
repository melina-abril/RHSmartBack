import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { idParamSchema, parse } from '../../shared/http/validation.js';
import { overtimeCompleteSchema, overtimeCreateSchema, overtimeListQuerySchema, overtimeScopeSchema } from './overtime.schemas.js';
import { overtimeService } from './overtime.service.js';

export const overtimeRouter = Router();

overtimeRouter.get('/', async (req, res) => {
  res.json(await overtimeService.list(parse(overtimeListQuerySchema, req.query), currentUser(res).id));
});

overtimeRouter.get('/:id', async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  res.json(await overtimeService.get(id, parse(overtimeScopeSchema, req.query), currentUser(res).id));
});

overtimeRouter.post('/', async (req, res) => {
  const record = await overtimeService.create(parse(overtimeCreateSchema, req.body), currentUser(res).id);
  res.status(201).json(record);
});

overtimeRouter.post('/:id/complete', async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  res.json(await overtimeService.complete(id, parse(overtimeCompleteSchema, req.body), currentUser(res).id));
});
