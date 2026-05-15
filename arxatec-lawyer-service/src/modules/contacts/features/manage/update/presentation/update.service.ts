import type { Express } from 'express';
import type { UpdateParamsRequest, UpdateRequest } from '../domain/update.payload';
import { findById, updateContact } from '../data/update.repository';
import { uploadFile, deleteFile, keyFromS3Url } from '../../../../../../infrastructure';
import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { assertContactTagIdsForWorkspace } from '../../../tags/shared/data/validate_tags.repository';

export async function updateService(
  workspace_id: string,
  params: UpdateParamsRequest,
  body: UpdateRequest,
  avatar: Express.Multer.File | undefined,
): Promise<void> {
  const contact = await findById(params.id, workspace_id);

  if (!contact) {
    throw new AppError(CONTACTS_MESSAGES.CONTACT_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  let profile_image: string | null | undefined;

  if (avatar) {
    if (contact.profile_image) {
      const oldKey = keyFromS3Url(contact.profile_image);
      if (oldKey) await deleteFile(oldKey);
    }

    const uploaded = await uploadFile(avatar, 'public/contacts/avatars');
    profile_image = uploaded.url;
  } else if (body.remove_avatar) {
    if (contact.profile_image) {
      const oldKey = keyFromS3Url(contact.profile_image);
      if (oldKey) await deleteFile(oldKey);
    }

    profile_image = null;
  }

  const data: {
    full_name?: string;
    phone?: string | null;
    dni?: string | null;
    email?: string | null;
    profile_image?: string | null;
  } = {};

  if (body.full_name !== undefined) data.full_name = body.full_name;
  if (body.phone !== undefined) data.phone = body.phone;
  if (body.dni !== undefined) data.dni = body.dni;
  if (body.email !== undefined) data.email = body.email;
  if (profile_image !== undefined) data.profile_image = profile_image;

  if (body.tag_ids !== undefined) {
    await assertContactTagIdsForWorkspace(workspace_id, body.tag_ids);
  }

  await updateContact({
    id: params.id,
    workspace_id,
    data,
    custom_fields: body.custom_fields,
    tag_ids: body.tag_ids,
  });
}