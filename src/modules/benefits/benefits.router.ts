import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { benefitsService } from './benefits.service.js';

export const benefitsRouter = Router();

/** GET /api/benefits: consulta exclusivamente los beneficios del legajo asociado a la sesión. */
benefitsRouter.get('/', async (_req, res) => {
  res.json(await benefitsService.listMyBenefits(currentUser(res).id));
});
