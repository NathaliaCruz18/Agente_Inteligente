import type { Express } from 'express';
import type { CreateRequest } from '../domain/create.payload';
import { uploadFile } from '../../../../../../infrastructure';
import { createContact } from '../data/create.repository';
import { assertContactTagIdsForWorkspace } from '../../../tags/shared/data/validate_tags.repository';

export async function createService(
  request: CreateRequest,
  avatar: Express.Multer.File | undefined,
  workspaceId: string,
): Promise<void> {
  let profileImage: string | null = null;

  if (avatar) {
    const uploaded = await uploadFile(avatar, 'public/contacts/avatars');
    profileImage = uploaded.url;
  }

  if (request.tag_ids?.length) {
    await assertContactTagIdsForWorkspace(workspaceId, request.tag_ids);
  }

  await createContact({
    full_name: request.full_name,
    phone: request.phone,
    dni: request.dni,
    email: request.email,
    profile_image: profileImage,
    workspace_id: workspaceId,
    custom_fields: request.custom_fields,
    tag_ids: request.tag_ids,
  });
}