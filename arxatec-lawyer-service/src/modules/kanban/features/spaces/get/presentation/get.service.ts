import { findById } from '../data/get.repository';
import { AppError } from '../../../../../../utils';
import { KANBAN_SPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { GetResponse } from '../domain/get.payload';

export async function getService(id: string, workspaceId: string): Promise<GetResponse> {
  const space = await findById(id, workspaceId);
  if (!space)
    throw new AppError(
      KANBAN_SPACES_MESSAGES.SPACE_NOT_FOUND,
      HttpStatusCodes.NOT_FOUND.code,
    );

  return {
    id: space.id,
    name: space.name,
    icon: space.icon,
    created_at: space.created_at,
    updated_at: space.updated_at,
  };
}
