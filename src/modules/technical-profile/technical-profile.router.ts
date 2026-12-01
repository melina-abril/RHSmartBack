import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { idParamSchema, parse } from '../../shared/http/validation.js';
import { qualificationListQuerySchema, qualificationRequestSchema } from './technical-profile.schemas.js';
import { technicalProfileService } from './technical-profile.service.js';

/** Montado bajo /api/technical-qualifications; la sesión ya es obligatoria en app.ts. */
export const technicalProfileRouter = Router();

technicalProfileRouter.get('/', async (req, res) => {
  res.json(await technicalProfileService.listMyQualifications(currentUser(res).id, parse(qualificationListQuerySchema, req.query)));
});

technicalProfileRouter.post('/', async (req, res) => {
  const result = await technicalProfileService.createMyQualification(currentUser(res).id, parse(qualificationRequestSchema, req.body));
  res.status(201).json(result);
});

technicalProfileRouter.get('/:id/document', async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  const document = await technicalProfileService.getMyQualificationDocument(currentUser(res).id, id);
  res.setHeader('Content-Type', document.contentType);
  res.setHeader('Content-Disposition', `inline; filename="document"; filename*=UTF-8''${encodeURIComponent(document.name)}`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.send(document.data);
});
