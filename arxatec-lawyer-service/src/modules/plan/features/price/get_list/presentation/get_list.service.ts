import { getPricesByPlan } from '../data/get_list.repository';

export async function getListService(planId: string) {
  return await getPricesByPlan(planId);
}
