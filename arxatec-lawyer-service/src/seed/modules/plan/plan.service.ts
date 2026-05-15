import { PLANS_SEED } from './plan.constants';
import { createPlanWithPrices, hasAnyPlans } from './plan.repository';
import { logger } from '../../../config/logger';

export async function seedPlans() {
  const plansAlreadyExist = await hasAnyPlans();

  if (plansAlreadyExist) {
    logger.info('Plans already exist. Skipping plans seed.');
    return [];
  }

  logger.info('Seeding plans...');

  const createdPlans = [];

  for (const planData of PLANS_SEED) {
    const plan = await createPlanWithPrices(planData);
    createdPlans.push(plan);
  }

  logger.info(`Successfully seeded ${createdPlans.length} plans.`);
  return createdPlans;
}
