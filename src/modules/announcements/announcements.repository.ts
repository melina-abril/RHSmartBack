import { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import type { AnnouncementListQuery } from './announcements.schemas.js';

/** Campos de los documentos cargados en announcements por la capa database. */
export interface AnnouncementDocument {
  title: string;
  publishedAt: Timestamp;
  issuer: string;
  recipients: string;
  text: string;
  companyCode: string;
  recipientEmployeeNumbers: string[];
  status: string;
  createdAt: Timestamp;
}

export type Announcement = AnnouncementDocument & { id: string };
export const ANNOUNCEMENTS_COLLECTION = { collectionName: 'announcements' } as const;

export interface AnnouncementRecipient {
  companyCode: string;
  employeeNumber: string;
}

interface PortalAccountDocument {
  userId?: string;
  companyCode?: string;
  employeeNumber?: string;
  active?: boolean;
  enabled?: boolean;
}

interface CompanyDocument {
  portalEnabled?: boolean;
  enabled?: boolean;
  enabledModules?: string[];
}

const collection = () => db.collection(ANNOUNCEMENTS_COLLECTION.collectionName);

const availableTo = (announcement: Announcement, recipient: AnnouncementRecipient): boolean =>
  announcement.companyCode === recipient.companyCode &&
  announcement.recipientEmployeeNumbers.includes(recipient.employeeNumber) &&
  announcement.status === 'PUBLISHED' &&
  announcement.publishedAt instanceof Timestamp &&
  announcement.publishedAt.toMillis() <= Date.now();

export const announcementsRepository = {
  /** La identidad se obtiene de la cuenta vinculada a la sesión, nunca de parámetros editables. */
  async findRecipient(userId: string): Promise<AnnouncementRecipient | undefined> {
    const accounts = await db.collection('portalAccounts').where('userId', '==', userId).limit(1).get();
    const account = accounts.docs[0]?.data() as PortalAccountDocument | undefined;
    if (!account || (account.active !== true && account.enabled !== true)) return undefined;
    if (!account.companyCode || !account.employeeNumber) return undefined;

    const companySnapshot = await db.collection('companies').doc(account.companyCode).get();
    const company = companySnapshot.data() as CompanyDocument | undefined;
    if (!company || (company.portalEnabled !== true && company.enabled !== true)) return undefined;
    if (company.enabledModules && !company.enabledModules.includes('announcements')) return undefined;

    return { companyCode: account.companyCode, employeeNumber: account.employeeNumber };
  },

  async findPage(
    recipient: AnnouncementRecipient,
    query: AnnouncementListQuery,
  ): Promise<{ items: Announcement[]; total: number }> {
    // El índice compuesto para empresa, destinatario, estado y fecha no está declarado por la base.
    // Se consulta una sola empresa y se aplica el resto del alcance ANTES de ordenar y paginar.
    const snapshot = await collection().where('companyCode', '==', recipient.companyCode).get();
    const matching = snapshot.docs
      .map((doc): Announcement => ({ ...(doc.data() as AnnouncementDocument), id: doc.id }))
      .filter((announcement) => availableTo(announcement, recipient))
      .sort((a, b) => b.publishedAt.toMillis() - a.publishedAt.toMillis());
    const offset = query.page * query.size;
    return { items: matching.slice(offset, offset + query.size), total: matching.length };
  },

  async findById(id: string, recipient: AnnouncementRecipient): Promise<Announcement | undefined> {
    const snapshot = await collection().doc(id).get();
    if (!snapshot.exists) return undefined;
    const announcement: Announcement = { ...(snapshot.data() as AnnouncementDocument), id: snapshot.id };
    return availableTo(announcement, recipient) ? announcement : undefined;
  },
};
