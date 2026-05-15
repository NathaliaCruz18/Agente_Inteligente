import prisma from '../../../../../../config/prisma_client';

export async function findPlanById(id: string) {
  return await prisma.plans.findUnique({
    where: { id },
  });
}

export async function hasSubscriptions(planId: string) {
  const count = await prisma.workspace_subscriptions.count({
    where: { plan_id: planId },
  });
  return count > 0;
}

export async function deletePlan(id: string) {
  await prisma.plans.delete({
    where: { id },
  });
}
