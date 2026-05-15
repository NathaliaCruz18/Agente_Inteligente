import { findById } from '../data/get.repository';
import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { ContactDetail } from '../../../../../../types';

export async function getService(id: string, workspaceId: string): Promise<ContactDetail> {
  const contact = await findById(id, workspaceId);

  if (!contact) {
    throw new AppError(CONTACTS_MESSAGES.CONTACT_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  return {
    id: contact.id,
    profile_image: contact.profile_image,
    full_name: contact.full_name,
    email: contact.email,
    phone: contact.phone,
    dni: contact.dni,
    created_at: contact.created_at,
    archived: contact.archived,
    is_draft: contact.is_draft,
    tags: contact.tags.map((t) => ({ id: t.id, name: t.name, color: t.color })),
    custom_fields: contact.custom_fields.map((f) => ({
      id: f.id,
      type: f.type,
      title: f.title,
      description: f.description,
      value: f.value,
      created_at: f.created_at,
    })),
  };
}
