import prisma from '../../../../../../config/prisma_client';
import { mapWorkspaceRoleToPrisma } from '../../../../../../infrastructure/mappers/workspaces';
import { PLAN_CODE, SUBSCRIPTION_STATUS, WORKSPACE_ROLES } from '../../../../../../types';
import { generateSnowflakeId } from '../../../../../../utils/snowflake_id';

type CreateWorkspaceData = {
  name: string;
  userId: string;
};

export async function createWorkspace(data: CreateWorkspaceData) {
  return prisma.$transaction(async (tx) => {
    const basicPlan = await tx.plans.findFirst({
      where: {
        code: PLAN_CODE.BASIC,
        active: true,
      },
      include: {
        prices: true,
      },
    });

    if (!basicPlan) {
      return null;
    }

    const workspace = await tx.workspaces.create({
      data: {
        name: data.name,
        public_id: generateSnowflakeId(),
        members: {
          create: {
            user_id: data.userId,
            role: mapWorkspaceRoleToPrisma(WORKSPACE_ROLES.OWNER),
          },
        },
      },
    });

    const planPriceId = basicPlan.prices[0]?.id ?? null;

    await tx.workspace_subscriptions.create({
      data: {
        workspace_id: workspace.id,
        user_id: data.userId,
        plan_id: basicPlan.id,
        plan_price_id: planPriceId,
        status: SUBSCRIPTION_STATUS.ACTIVE,
      },
    });

    return workspace;
  });
}