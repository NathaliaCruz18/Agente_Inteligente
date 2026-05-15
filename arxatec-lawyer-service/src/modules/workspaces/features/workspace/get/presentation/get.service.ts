import { AppError } from '../../../../../../utils/errors';
import { HttpStatusCodes } from '../../../../../../constants/http_status_codes';
import { getWorkspaceById } from '../data/get.repository';
import { WORKSPACES_MESSAGES } from '../../../../../../constants';

export async function getService(workspaceId: string, role: string) {
  const workspace = await getWorkspaceById(workspaceId);

  if (!workspace) {
    throw new AppError(
      WORKSPACES_MESSAGES.WORKSPACE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  return {
    id: workspace.public_id,
    avatar: workspace.avatar,
    name: workspace.name,
    created_at: workspace.created_at,
    updated_at: workspace.updated_at,
    rol: role,
    planId: workspace.subscription?.plan?.code ?? 'basic',
  };
}