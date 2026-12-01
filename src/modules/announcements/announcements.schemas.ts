import { z } from 'zod';
import { pageQuerySchema } from '../../shared/http/page.js';

export const announcementListQuerySchema = pageQuerySchema;
export type AnnouncementListQuery = z.output<typeof announcementListQuerySchema>;

export interface AnnouncementResponse {
  id: string;
  title: string;
  publishedAt: string;
  issuer: string;
  recipients: string;
  text: string;
}
