import { db } from '../../config/database.js';
import { countOf } from '../../shared/db/db-utils.js';

export interface DashboardCounts {
  activeEmployees: number;
  pendingRequests: number;
  upcomingEvents: number;
}

/** Consultas de solo lectura sobre colecciones existentes; el panel no crea colecciones propias. */
export const dashboardRepository = {
  async countSummary(today: string): Promise<DashboardCounts> {
    const [activeEmployees, pendingRequests, upcomingEvents] = await Promise.all([
      countOf(db.collection('employees').where('status', '==', 'ACTIVE')),
      countOf(db.collection('requests').where('status', '==', 'PENDING')),
      countOf(db.collection('calendarEvents').where('date', '>=', today)),
    ]);

    return { activeEmployees, pendingRequests, upcomingEvents };
  },
};
