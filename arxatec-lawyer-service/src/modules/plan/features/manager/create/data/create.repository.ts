import prisma from '../../../../../../config/prisma_client';
import { toPrismaPlanCode } from '../../../../../../infrastructure/mappers/plan';
import type { CreatePayload } from '../domain/create.payload';
import type { PlanCode } from '../../../../../../types';

export async function validatePlanCodeExists(code: PlanCode) {
  const found = await prisma.plans.findUnique({
    where: { code: toPrismaPlanCode(code) },
    select: { id: true },
  });

  return found !== null;
}

export async function createPlan(payload: CreatePayload) {
  await prisma.plans.create({
    data: {
      code: toPrismaPlanCode(payload.code),
      name: payload.name,
      description: payload.description ?? undefined,
      active: payload.active ?? undefined,
      max_users: payload.max_users,
      storage_limit: payload.storage_limit,
      credits_limit: payload.credits_limit,
      word_addin: payload.word_addin ?? undefined,
      provider_product_id: payload.provider_product_id ?? undefined,
    },
    select: { id: true },
  });
}