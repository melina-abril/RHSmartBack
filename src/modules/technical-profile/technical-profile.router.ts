import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { idParamSchema, parse } from '../../shared/http/validation.js';
import { qualificationRequestSchema } from './technical-profile.schemas.js';
import { technicalProfileService } from './technical-profile.service.js';

export const technicalProfileRouter = Router();

/** GET /api/technical-profile */
technicalProfileRouter.get('/', async (_req, res) => {
  res.json(await technicalProfileService.listMyQualifications(currentUser(res).id));
});

/** POST /api/technical-profile: documento en JSON como { name, contentType, base64 }. */
technicalProfileRouter.post('/', async (req, res) => {
  const request = parse(qualificationRequestSchema, req.body);
  const record = await technicalProfileService.createMyQualification(request, currentUser(res).id);
  res.status(201).json(record);
});

/** GET /api/technical-profile/:id/document */
technicalProfileRouter.get('/:id/document', async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  const document = await technicalProfileService.getMyQualificationDocument(id, currentUser(res).id);
  const safeName = document.name.replace(/[\r\n"\\]/g, '_');
  res.setHeader('Content-Type', document.contentType);
  res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.send(document.data);
});
