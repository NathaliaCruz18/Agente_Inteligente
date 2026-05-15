import { getWorkspaceStorageInfo } from '../data/quota.repository';
import { AppError } from '../../../../../../utils';
import {
  DOCUMENTS_FOLDERS_MESSAGES,
  HttpStatusCodes,
  PLANS_MIDDLEWARE_MESSAGES,
} from '../../../../../../constants';

export const quotaService = async (workspaceId: string) => {
  const workspace = await getWorkspaceStorageInfo(workspaceId);

  if (!workspace) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.STORAGE_USER_NOT_FOUND,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  if (!workspace.subscription?.plan) {
    throw new AppError(
      PLANS_MIDDLEWARE_MESSAGES.SUBSCRIPTION_NOT_FOUND_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  return {
    storage_used: workspace.storage_used.toString(),
    storage_limit: workspace.subscription.plan.storage_limit.toString(),
  };
};