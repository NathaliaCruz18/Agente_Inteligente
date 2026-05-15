import prisma from '../../../../../../config/prisma_client';
import type { CustomFieldItemInput } from '../domain/shared.schema';

export type CustomFieldCreateManyRow = {
  contact_id: string;
  type: CustomFieldItemInput['type'];
  title: string;
  description: string | null;
  value: string | null;
};

export function mapCustomFieldsForCreateMany(
  contactId: string,
  fields: CustomFieldItemInput[],
): CustomFieldCreateManyRow[] {
  return fields.map((field) => ({
    contact_id: contactId,
    type: field.type,
    title: field.title.trim(),
    description: field.description ?? null,
    value: field.value ?? null,
  }));
}

export function findActiveContactForWorkspace(
  id: string,
  workspaceId: string,
): Promise<{ id: string } | null> {
  return prisma.contacts.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
      archived: false,
      is_draft: false,
    },
    select: {
      id: true,
    },
  });
}

export function findNonArchivedContactForWorkspace(
  id: string,
  workspaceId: string,
): Promise<{ id: string; is_draft: boolean } | null> {
  return prisma.contacts.findFirst({
    where: {
      id,
      workspace_id: workspaceId,
      archived: false,
    },
    select: {
      id: true,
      is_draft: true,
    },
  });
}