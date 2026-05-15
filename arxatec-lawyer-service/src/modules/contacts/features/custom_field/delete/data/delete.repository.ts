import prisma from '../../../../../../config/prisma_client';

export function findCustomFieldInWorkspace(
  fieldId: string,
  contactId: string,
  workspaceId: string,
): Promise<{ id: string } | null> {
  return prisma.contact_custom_fields.findFirst({
    where: {
      id: fieldId,
      contact_id: contactId,
      contact: {
        workspace_id: workspaceId,
        archived: false,
      },
    },
    select: {
      id: true,
    },
  });
}

export async function deleteCustomFieldById(fieldId: string): Promise<void> {
  await prisma.contact_custom_fields.delete({
    where: { id: fieldId },
    select: { id: true },
  });
}