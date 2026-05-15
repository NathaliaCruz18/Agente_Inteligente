import prisma from '../../../../../../config/prisma_client';
import { mapCustomFieldsForCreateMany } from '../../../custom_field/shared/data/shared.repository';
import type { CustomFieldItemInput } from '../../../custom_field/shared/domain/shared.schema';

export async function findById(id: string, workspace_id: string) {
  return prisma.contacts.findFirst({
    where: { id, workspace_id, archived: false },
    select: { id: true, profile_image: true, full_name: true, phone: true, dni: true, email: true },
  });
}

export async function updateContact(input: {
  id: string;
  workspace_id: string;
  data: {
    full_name?: string;
    phone?: string | null;
    dni?: string | null;
    email?: string | null;
    profile_image?: string | null;
  };
  custom_fields?: CustomFieldItemInput[];
  tag_ids?: string[];
}) {
  const { id, workspace_id, data, custom_fields, tag_ids } = input;

  await prisma.$transaction(async (tx) => {
    await tx.contacts.updateMany({
      where: { id, workspace_id, archived: false },
      data: {
        is_draft: false,
        ...(data.full_name !== undefined && { full_name: data.full_name }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.dni !== undefined && { dni: data.dni }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.profile_image !== undefined && { profile_image: data.profile_image }),
      },
    });

    if (custom_fields) {
      await tx.contact_custom_fields.deleteMany({
        where: { contact_id: id },
      });

      if (custom_fields.length > 0) {
        await tx.contact_custom_fields.createMany({
          data: mapCustomFieldsForCreateMany(id, custom_fields),
        });
      }
    }

    if (tag_ids !== undefined) {
      await tx.contacts.update({
        where: { id },
        data: {
          tags: { set: tag_ids.map((tid) => ({ id: tid })) },
        },
      });
    }
  });
}
