import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { requireRole } from '../../shared/auth/require-session.js';
import { idParamSchema, parse } from '../../shared/http/validation.js';
import { administrationPageQuerySchema, createRoleSchema, createUserSchema, updateRolePermissionsSchema, updateUserAccessSchema } from './administration.schemas.js';
import { administrationService } from './administration.service.js';

export const administrationRouter = Router();

administrationRouter.get('/users', requireRole('ADMIN'), async (req, res) => {
  res.json(await administrationService.listUsers(parse(administrationPageQuerySchema, req.query)));
});

administrationRouter.post('/users', requireRole('ADMIN'), async (req, res) => {
  res.status(201).json(await administrationService.createUser(parse(createUserSchema, req.body)));
});

administrationRouter.patch('/users/:id', requireRole('ADMIN'), async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  res.json(await administrationService.updateUserAccess(id, parse(updateUserAccessSchema, req.body), currentUser(res).id));
});

administrationRouter.get('/roles', requireRole('ADMIN'), async (req, res) => {
  res.json(await administrationService.listRoles(parse(administrationPageQuerySchema, req.query)));
});

administrationRouter.post('/roles', requireRole('ADMIN'), async (req, res) => {
  res.status(201).json(await administrationService.createRole(parse(createRoleSchema, req.body), currentUser(res).id));
});

administrationRouter.get('/roles/:id/permissions', requireRole('ADMIN'), async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  res.json(await administrationService.listRolePermissions(id));
});

administrationRouter.put('/roles/:id/permissions', requireRole('ADMIN'), async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  res.json(await administrationService.updateRolePermissions(id, parse(updateRolePermissionsSchema, req.body), currentUser(res).id));
});

administrationRouter.get('/roles/:id/changes', requireRole('ADMIN'), async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  res.json(await administrationService.listRoleChanges(id, parse(administrationPageQuerySchema, req.query)));
});
