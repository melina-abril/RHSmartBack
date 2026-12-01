import { Router } from 'express';
import { clientsProjectsAssignmentsRouter } from './modules/clients-projects-assignments/clients-projects-assignments.router.js';
import { notificationsRouter } from './modules/notifications/notifications.router.js';
import { administrationRouter } from './modules/administration/administration.router.js';
import { dataImportRouter } from './modules/data-import/data-import.router.js';
import { portalAccessRouter } from './modules/portal-access/portal-access.router.js';
import { dashboardRouter } from './modules/dashboard/dashboard.router.js';
import { employeesRouter } from './modules/employees/employees.router.js';

export const apiRouter = Router();

apiRouter.use('/clients-projects-assignments', clientsProjectsAssignmentsRouter);
apiRouter.use('/notifications', notificationsRouter);
apiRouter.use('/administration', administrationRouter);
apiRouter.use('/data-import', dataImportRouter);
apiRouter.use('/portal-access', portalAccessRouter);
apiRouter.use('/dashboard', dashboardRouter);
apiRouter.use('/employees', employeesRouter);
