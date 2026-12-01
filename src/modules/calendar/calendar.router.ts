import { Router } from 'express';
import { currentUser } from '../../shared/auth/current-user.js';
import { parse } from '../../shared/http/validation.js';
import { calendarQuerySchema } from './calendar.schemas.js';
import { calendarService } from './calendar.service.js';

/** Montado por src/routes.ts en /api/calendar-events; app.ts exige sesión. */
export const calendarRouter = Router();

calendarRouter.get('/', async (req, res) => {
  const query = parse(calendarQuerySchema, req.query);
  res.json(await calendarService.getPersonalCalendar(currentUser(res).id, query));
});
