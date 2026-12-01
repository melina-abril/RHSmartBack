import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { benefitsService } from './benefits.service.js';

export const benefitsRouter = Router();

/** La empresa y el legajo se obtienen de la sesión; esta ruta no acepta identificadores del cliente. */
benefitsRouter.get('/', async (_req, res) => {
  res.json(await benefitsService.getMyBenefits(currentUser(res).id));
});
