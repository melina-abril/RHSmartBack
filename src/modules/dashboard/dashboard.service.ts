import { dashboardRepository } from './dashboard.repository.js';
import type { DashboardSummaryResponse } from './dashboard.schemas.js';

export const dashboardService = {
  async getSummary(): Promise<DashboardSummaryResponse> {
    const today = new Date().toISOString().slice(0, 10);
    return dashboardRepository.countSummary(today);
  },
};
