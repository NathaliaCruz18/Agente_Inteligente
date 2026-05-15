import { createWorkspace } from './workspaces.repository';
import { DEFAULT_WORKSPACE } from './workspaces.constants';
import { logger } from '../../../config/logger';
import { PLAN_CODE } from '../../../types';

export async function seedWorkspace(userId: string) {
  const workspace = await createWorkspace(DEFAULT_WORKSPACE.name, userId, PLAN_CODE.BASIC);
  logger.info(`Created workspace: ${workspace.name} for user ${userId}`);
  return workspace;
}