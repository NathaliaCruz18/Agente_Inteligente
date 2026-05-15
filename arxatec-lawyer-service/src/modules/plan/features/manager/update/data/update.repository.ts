import prisma from '../../../../../../config/prisma_client';
import type { UpdatePayload } from '../domain/update.payload';
import type { PlanCode } from '../../../../../../types';

export async function findPlanById(id: string) {
  return await prisma.plans.findUnique({
    where: { id },
    select: { id: true },
  });
}

export async function validatePlanCodeExists(code: PlanCode, excludeId: string) {
  const found = await prisma.plans.findFirst({
    where: {
      code,
      id: { not: excludeId },
    },
    select: { id: true },
  });

  return found !== null;
}

export async function updatePlan(id: string, payload: UpdatePayload) {
  await prisma.plans.update({
    where: { id },
    data: {
      code: payload.code,
      name: payload.name,
      description: payload.description ?? undefined,
      active: payload.active ?? undefined,

      max_users: payload.max_users,
      storage_limit: payload.storage_limit,
      credits_limit: payload.credits_limit,

      word_addin: payload.word_addin ?? undefined,
      provider_product_id: payload.provider_product_id ?? undefined,
    },
  });
}
