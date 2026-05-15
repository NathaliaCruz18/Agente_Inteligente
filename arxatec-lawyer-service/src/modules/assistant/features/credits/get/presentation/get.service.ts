import { AppError } from '../../../../../../utils';
import {
  HttpStatusCodes,
  PLANS_MIDDLEWARE_MESSAGES,
  WORKSPACES_MESSAGES,
} from '../../../../../../constants';
import { getWorkspaceTokenCredits } from '../data/get.repository';

export type WorkspaceTokenCreditsDto = {
  tokens_used: string;
  credits_used: number;
  credits_limit: number;
  credits_remaining: number;
};

export async function getCreditsService(workspaceId: string): Promise<WorkspaceTokenCreditsDto> {
  const workspace = await getWorkspaceTokenCredits(workspaceId);

  if (!workspace) {
    throw new AppError(WORKSPACES_MESSAGES.WORKSPACE_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  if (!workspace.subscription?.plan) {
    throw new AppError(
      PLANS_MIDDLEWARE_MESSAGES.SUBSCRIPTION_NOT_FOUND_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  const tokensUsed = workspace.token_usage[0]?.tokens_used ?? 0;
  const creditsUsed = Number(workspace.token_usage[0]?.credits_used ?? 0);
  const creditsLimit = Number(workspace.subscription.plan.credits_limit ?? 0);
  const creditsRemaining = Math.max(0, creditsLimit - creditsUsed);

  return {
    tokens_used: tokensUsed.toString(),
    credits_used: creditsUsed,
    credits_limit: creditsLimit,
    credits_remaining: creditsRemaining,
  };
}
