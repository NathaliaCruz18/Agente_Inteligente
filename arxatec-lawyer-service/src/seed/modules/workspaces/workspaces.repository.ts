import prisma from '../../../config/prisma_client';
import { mapWorkspaceRoleToPrisma } from '../../../infrastructure/mappers/workspaces';
import { PLAN_CODE, PlanCode, SUBSCRIPTION_STATUS, WORKSPACE_ROLES } from '../../../types';
import { generateSnowflakeId } from '../../../utils/snowflake_id';

export async function findPlanByCode(code: PlanCode) {
  return await prisma.plans.findFirst({
    where: { code, active: true },
    include: {
      prices: true,
    },
  });
}

export async function createWorkspace(
  name: string,
  ownerId: string,
  planCode: PlanCode = PLAN_CODE.BASIC,
) {
  const existingMember = await prisma.workspace_member.findFirst({
    where: {
      user_id: ownerId,
      role: mapWorkspaceRoleToPrisma(WORKSPACE_ROLES.OWNER),
    },
    include: {
      workspace: true,
    },
  });

  const selectedPlan = await findPlanByCode(planCode);
  if (!selectedPlan) {
    throw new Error(`Plan ${planCode} no encontrado. Ejecuta el seed de planes primero.`);
  }

  if (existingMember) {
    const existingSubscription = await prisma.workspace_subscriptions.findUnique({
      where: {
        workspace_id: existingMember.workspace.id,
      },
      select: { id: true },
    });

    if (!existingSubscription) {
      const planPriceId = selectedPlan.prices[0]?.id ?? null;

      await prisma.workspace_subscriptions.create({
        data: {
          workspace_id: existingMember.workspace.id,
          user_id: ownerId,
          plan_id: selectedPlan.id,
          plan_price_id: planPriceId,
          status: SUBSCRIPTION_STATUS.ACTIVE,
        },
      });
    }

    return existingMember.workspace;
  }

  return prisma.$transaction(async (tx) => {
    const workspace = await tx.workspaces.create({
      data: {
        name,
        public_id: generateSnowflakeId(),
        members: {
          create: {
            user_id: ownerId,
            role: mapWorkspaceRoleToPrisma(WORKSPACE_ROLES.OWNER),
          },
        },
      },
    });

    const planPriceId = selectedPlan.prices[0]?.id ?? null;

    await tx.workspace_subscriptions.create({
      data: {
        workspace_id: workspace.id,
        user_id: ownerId,
        plan_id: selectedPlan.id,
        plan_price_id: planPriceId,
        status: SUBSCRIPTION_STATUS.ACTIVE,
      },
    });

    return workspace;
  });
}