import { AppError } from '../../../../../../utils/errors';
import { HttpStatusCodes } from '../../../../../../constants/http_status_codes';
import { getWorkspaceWithPlan } from '../data/plan.repository';
import { WORKSPACES_MESSAGES } from '../../../../../../constants';
import { WorkspaceWithPlanResponse } from '../domain/plan.payload';

export async function getWithPlanService(workspaceId: string): Promise<WorkspaceWithPlanResponse> {
  const workspace = await getWorkspaceWithPlan(workspaceId);

  if (!workspace) {
    throw new AppError(
      WORKSPACES_MESSAGES.WORKSPACE_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  const tokensUsed = workspace.token_usage[0]?.tokens_used ?? 0;
  const creditsUsed = Number(workspace.token_usage[0]?.credits_used ?? 0);
  const creditsLimit = Number(workspace.subscription?.plan?.credits_limit ?? 0);
  const creditsRemaining = Math.max(0, creditsLimit - creditsUsed);

  return {
    id: workspace.public_id.toString(),
    public_id: workspace.public_id.toString(),
    name: workspace.name,
    avatar: workspace.avatar,
    storage_used: workspace.storage_used.toString(),
    storage_limit: workspace.storage_limit.toString(),
    created_at: workspace.created_at,
    updated_at: workspace.updated_at,
    plan: workspace.subscription?.plan
      ? {
          code: workspace.subscription.plan.code,
          name: workspace.subscription.plan.name,
          credits_limit: workspace.subscription.plan.credits_limit.toString(),
          storage_limit: workspace.subscription.plan.storage_limit.toString(),
          max_users: Number(workspace.subscription.plan.max_users),
        }
      : null,
    subscription_status: workspace.subscription?.status || null,
    current_period_start: workspace.subscription?.current_period_start || null,
    current_period_end: workspace.subscription?.current_period_end || null,
    credits: {
      tokens_used: tokensUsed.toString(),
      credits_used: creditsUsed,
      credits_limit: creditsLimit,
      credits_remaining: creditsRemaining,
    },
  };
}
