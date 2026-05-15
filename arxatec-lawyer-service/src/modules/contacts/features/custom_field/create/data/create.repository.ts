import prisma from '../../../../../../config/prisma_client';
import type { CustomFieldItemInput } from '../../shared/domain/shared.schema';

export function findCustomFieldByTitleForContact(contactId: string, title: string) {
  return prisma.contact_custom_fields.findFirst({
    where: { contact_id: contactId, title },
    select: { id: true },
  });
}

export function createCustomFieldRow(input: {
  contact_id: string;
  type: CustomFieldItemInput['type'];
  title: string;
  description?: string | null;
  value?: string | null;
}) {
  return prisma.contact_custom_fields.create({
    data: {
      contact_id: input.contact_id,
      type: input.type,
      title: input.title,
      description: input.description ?? null,
      value: input.value ?? null,
    },
    select: {
      id: true,
      type: true,
      title: true,
      description: true,
      value: true,
      created_at: true,
    },
  });
}