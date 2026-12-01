import { toIsoDateTime } from '../../shared/db/db-utils.js';
import { ForbiddenError, NotFoundError } from '../../shared/errors/http-errors.js';
import { toPageResponse, type PageResponse } from '../../shared/http/page.js';
import { announcementsRepository, type Announcement, type AnnouncementRecipient } from './announcements.repository.js';
import type { AnnouncementListQuery, AnnouncementResponse } from './announcements.schemas.js';

const toResponse = (announcement: Announcement): AnnouncementResponse => ({
  id: announcement.id,
  title: announcement.title,
  publishedAt: toIsoDateTime(announcement.publishedAt),
  issuer: announcement.issuer,
  recipients: announcement.recipients,
  text: announcement.text,
});

const recipientFor = async (userId: string): Promise<AnnouncementRecipient> => {
  const recipient = await announcementsRepository.findRecipient(userId);
  if (!recipient) throw new ForbiddenError('El acceso a los comunicados no está habilitado para tu cuenta.');
  return recipient;
};

export const announcementsService = {
  async list(userId: string, query: AnnouncementListQuery): Promise<PageResponse<AnnouncementResponse>> {
    const recipient = await recipientFor(userId);
    const { items, total } = await announcementsRepository.findPage(recipient, query);
    return toPageResponse(items.map(toResponse), total, query);
  },

  async get(userId: string, id: string): Promise<AnnouncementResponse> {
    const recipient = await recipientFor(userId);
    const announcement = await announcementsRepository.findById(id, recipient);
    if (!announcement) throw new NotFoundError('El comunicado no está disponible.');
    return toResponse(announcement);
  },
};
