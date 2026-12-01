import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { parse } from '../../shared/http/validation.js';
import { contractQuerySchema } from './employees-2.schemas.js';
import { employees2Service } from './employees-2.service.js';

export const employees2Router = Router();

/** GET /api/employees-2/me */
employees2Router.get('/me', async (_req, res) => {
  res.json(await employees2Service.getMyEmployeeProfile(currentUser(res)));
});

/** GET /api/employees-2/me/contract?action=open|download */
employees2Router.get('/me/contract', async (req, res) => {
  const { action } = parse(contractQuerySchema, req.query);
  const contract = await employees2Service.getMyContract(currentUser(res));
  const disposition = action === 'download' ? 'attachment' : 'inline';
  const safeName = contract.fileName.replace(/[\r\n\\/";]+/g, '_');
  res.setHeader('Content-Type', contract.mimeType);
  res.setHeader('Content-Disposition', `${disposition}; filename="${safeName}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  res.end(contract.contents);
});
