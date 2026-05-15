import prisma from '../../../../../../config/prisma_client';
import type { CustomFieldItemInput } from '../../shared/domain/shared.schema';

export type CustomFieldLookupRow = {
  id: string;
};

export type UpdatedCustomFieldRow = {
  id: string;
  type: CustomFieldItemInput['type'];
  title: string;
  description: string | null;
  value: string | null;
  created_at: Date;
};

export function findCustomFieldInWorkspace(
  fieldId: string,
  contactId: string,
  workspaceId: string,
): Promise<CustomFieldLookupRow | null> {
  return prisma.contact_custom_fields.findFirst({
    where: {
      id: fieldId,
      contact_id: contactId,
      contact: {
        workspace_id: workspaceId,
        archived: false,
      },
    },
    select: { id: true },
  });
}

export function findCustomFieldByTitleExcludingId(
  contactId: string,
  title: string,
  excludeFieldId: string,
): Promise<CustomFieldLookupRow | null> {
  return prisma.contact_custom_fields.findFirst({
    where: {
      contact_id: contactId,
      title,
      NOT: { id: excludeFieldId },
    },
    select: { id: true },
  });
}

export function updateCustomFieldRow(
  fieldId: string,
  data: {
    type: CustomFieldItemInput['type'];
    title: string;
    description: string | null;
    value?: string | null;
  },
): Promise<UpdatedCustomFieldRow> {
  const { value, ...rest } = data;

  return prisma.contact_custom_fields.update({
    where: { id: fieldId },
    data: {
      ...rest,
      ...(value !== undefined ? { value } : {}),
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