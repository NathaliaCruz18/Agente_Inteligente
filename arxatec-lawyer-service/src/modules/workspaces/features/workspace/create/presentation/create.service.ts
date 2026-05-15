import { createWorkspace } from '../data/create.repository';
import { CreateRequest } from '../domain/create.payload';
import { AuthUser } from '../../../../../../types';
import { AppError } from '../../../../../../utils';
import { WORKSPACES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

export async function createService(request: CreateRequest, user: AuthUser) {
  const workspace = await createWorkspace({
    name: request.name,
    userId: user.id,
  });

  if (!workspace) {
    throw new AppError(
      WORKSPACES_MESSAGES.BASIC_PLAN_NOT_FOUND_ERROR,
      HttpStatusCodes.SERVICE_UNAVAILABLE.code,
    );
  }

  return workspace;
}
