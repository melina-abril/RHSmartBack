import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { parse } from '../../shared/http/validation.js';
import { contractFileQuerySchema } from './employees-2.schemas.js';
import { employees2Service } from './employees-2.service.js';

export const employees2Router = Router();

employees2Router.get('/profile', async (_req, res) => {
  res.json(await employees2Service.getMyEmployeeProfile(currentUser(res)));
});

employees2Router.get('/contract/file', async (req, res) => {
  const { disposition } = parse(contractFileQuerySchema, req.query);
  const file = await employees2Service.getMyContractFile(currentUser(res));
  const safeName = encodeURIComponent(file.fileName).replace(/['()]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`);
  res.setHeader('Content-Disposition', `${disposition}; filename="contract"; filename*=UTF-8''${safeName}`);
  res.setHeader('Content-Type', file.mimeType);
  res.send(file.content);
});
