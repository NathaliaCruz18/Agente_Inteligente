import prisma from '../../../../../../config/prisma_client';
import type { CustomFieldItemInput } from '../../shared/domain/shared.schema';

export type CustomFieldListRow = {
  id: string;
  type: CustomFieldItemInput['type'];
  title: string;
  description: string | null;
  value: string | null;
  created_at: Date;
};

export function listCustomFieldsByContact(
  contactId: string,
  workspaceId: string,
): Promise<CustomFieldListRow[]> {
  return prisma.contact_custom_fields.findMany({
    where: {
      contact_id: contactId,
      contact: {
        workspace_id: workspaceId,
        archived: false,
      },
    },
    orderBy: { created_at: 'asc' },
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