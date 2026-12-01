import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { requireRole } from '../../shared/auth/require-session.js';
import { parse } from '../../shared/http/validation.js';
import { dataImportService } from './data-import.service.js';
import { executeRequestSchema, importJobListQuerySchema, importJobParamSchema, importRecordListQuerySchema, previewRequestSchema, templateParamSchema } from './data-import.schemas.js';

export const dataImportRouter = Router();

dataImportRouter.get('/templates/:category', requireRole('ADMIN'), (req, res) => {
  const { category } = parse(templateParamSchema, req.params);
  res.json(dataImportService.getTemplate(category));
});

dataImportRouter.post('/preview', requireRole('ADMIN'), async (req, res) => {
  const user = currentUser(res);
  const job = await dataImportService.preview(parse(previewRequestSchema, req.body), { id: user.id, email: user.email });
  res.status(201).json(job);
});

dataImportRouter.get('/jobs', requireRole('ADMIN'), async (req, res) => {
  res.json(await dataImportService.listJobs(parse(importJobListQuerySchema, req.query)));
});

dataImportRouter.get('/jobs/:id', requireRole('ADMIN'), async (req, res) => {
  const { id } = parse(importJobParamSchema, req.params);
  res.json(await dataImportService.getJob(id));
});

dataImportRouter.get('/jobs/:id/records', requireRole('ADMIN'), async (req, res) => {
  const { id } = parse(importJobParamSchema, req.params);
  res.json(await dataImportService.listRecords(id, parse(importRecordListQuerySchema, req.query)));
});

dataImportRouter.post('/jobs/:id/execute', requireRole('ADMIN'), async (req, res) => {
  const { id } = parse(importJobParamSchema, req.params);
  res.json(await dataImportService.execute(id, parse(executeRequestSchema, req.body), currentUser(res).id));
});
