import prisma from '../../../../../../config/prisma_client';
import { mapCustomFieldsForCreateMany } from '../../../custom_field/shared/data/shared.repository';
import type { CustomFieldItemInput } from '../../../custom_field/shared/domain/shared.schema';

interface CreateContactArgs {
  full_name: string;
  phone?: string;
  dni?: string;
  email?: string;
  profile_image?: string | null;
  workspace_id: string;
  custom_fields?: CustomFieldItemInput[];
  tag_ids?: string[];
}

export async function createContact(args: CreateContactArgs): Promise<void> {
  const {
    full_name,
    phone,
    dni,
    email,
    profile_image,
    workspace_id,
    custom_fields,
    tag_ids,
  } = args;

  await prisma.$transaction(async (tx) => {
    const created = await tx.contacts.create({
      data: {
        full_name,
        phone: phone ?? null,
        dni: dni ?? null,
        email: email ?? null,
        profile_image: profile_image ?? null,
        workspace: { connect: { id: workspace_id } },
        ...(tag_ids?.length
          ? { tags: { connect: tag_ids.map((id) => ({ id })) } }
          : {}),
      },
      select: { id: true },
    });

    if (custom_fields?.length) {
      await tx.contact_custom_fields.createMany({
        data: mapCustomFieldsForCreateMany(created.id, custom_fields),
      });
    }
  });
}