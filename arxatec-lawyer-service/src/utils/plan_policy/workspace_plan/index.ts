import prisma from '../../../config/prisma_client';

export async function resolveWorkspacePlanContext(workspaceId: string) {
  const subscription = await prisma.workspace_subscriptions.findUnique({
    where: {
      workspace_id: workspaceId,
    },
    select: {
      status: true,
      current_period_end: true,
      cancel_at_period_end: true,
      plan: {
        select: {
          id: true,
          code: true,
          name: true,
          active: true,
          max_users: true,
          cases_limit: true,
          storage_limit: true,
          credits_limit: true,
          word_addin: true,
          provider_product_id: true,
        },
      },
    },
  });

  if (!subscription) return null;

  return {
    id: subscription.plan.id,
    code: subscription.plan.code,
    name: subscription.plan.name,
    active: subscription.plan.active,
    max_users: subscription.plan.max_users,
    cases_limit: subscription.plan.cases_limit,
    storage_limit: subscription.plan.storage_limit,
    credits_limit: subscription.plan.credits_limit,
    word_addin: subscription.plan.word_addin,
    provider_product_id: subscription.plan.provider_product_id ?? null,
    subscription_status: subscription.status,
    current_period_end: subscription.current_period_end ?? null,
    cancel_at_period_end: subscription.cancel_at_period_end,
  };
}
