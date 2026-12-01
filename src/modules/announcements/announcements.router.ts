import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { idParamSchema, parse } from '../../shared/http/validation.js';
import { announcementListQuerySchema } from './announcements.schemas.js';
import { announcementsService } from './announcements.service.js';

export const announcementsRouter = Router();

announcementsRouter.get('/', async (req, res) => {
  const query = parse(announcementListQuerySchema, req.query);
  res.json(await announcementsService.list(currentUser(res).id, query));
});

announcementsRouter.get('/:id', async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  res.json(await announcementsService.get(currentUser(res).id, id));
});
