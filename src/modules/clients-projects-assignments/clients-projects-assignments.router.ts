import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { requireRole } from '../../shared/auth/require-session.js';
import { idParamSchema, parse } from '../../shared/http/validation.js';
import { assignmentParamsSchema, assignmentQuerySchema, catalogQuerySchema, createAssignmentSchema, finishAssignmentSchema, projectQuerySchema, updateAssignmentSchema } from './clients-projects-assignments.schemas.js';
import { clientsProjectsAssignmentsService as service } from './clients-projects-assignments.service.js';

export const clientsProjectsAssignmentsRouter = Router();
const authorized = requireRole('ADMIN', 'ADMIN_RRHH');

clientsProjectsAssignmentsRouter.get('/clients', authorized, async (req, res) => {
  res.json(await service.listClients(parse(catalogQuerySchema, req.query)));
});
clientsProjectsAssignmentsRouter.get('/clients/:id/countries', authorized, async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  res.json(await service.listClientCountries(id, parse(catalogQuerySchema, req.query)));
});
clientsProjectsAssignmentsRouter.get('/clients/:id/projects', authorized, async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  res.json(await service.listClientProjects(id, parse(projectQuerySchema, req.query)));
});
clientsProjectsAssignmentsRouter.get('/projects/:id/contacts', authorized, async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  res.json(await service.listProjectContacts(id, parse(catalogQuerySchema, req.query)));
});
clientsProjectsAssignmentsRouter.get('/employees/:id/assignments', authorized, async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  res.json(await service.listEmployeeAssignments(id, parse(assignmentQuerySchema, req.query)));
});
clientsProjectsAssignmentsRouter.get('/employees/:id/assignments/:assignmentId/changes', authorized, async (req, res) => {
  const { id, assignmentId } = parse(assignmentParamsSchema, req.params);
  res.json(await service.listAssignmentChanges(id, assignmentId, parse(assignmentQuerySchema, req.query)));
});
clientsProjectsAssignmentsRouter.post('/employees/:id/assignments', authorized, async (req, res) => {
  const { id } = parse(idParamSchema, req.params);
  const result = await service.createAssignment(id, parse(createAssignmentSchema, req.body), currentUser(res).id);
  res.status(201).json(result);
});
clientsProjectsAssignmentsRouter.patch('/employees/:id/assignments/:assignmentId', authorized, async (req, res) => {
  const { id, assignmentId } = parse(assignmentParamsSchema, req.params);
  res.json(await service.updateAssignment(id, assignmentId, parse(updateAssignmentSchema, req.body), currentUser(res).id));
});
clientsProjectsAssignmentsRouter.post('/employees/:id/assignments/:assignmentId/finish', authorized, async (req, res) => {
  const { id, assignmentId } = parse(assignmentParamsSchema, req.params);
  res.json(await service.finishAssignment(id, assignmentId, parse(finishAssignmentSchema, req.body), currentUser(res).id));
});
