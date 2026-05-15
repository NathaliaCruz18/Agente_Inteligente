import { getPlans } from '../data/get_list.repository';

function serializePlanForJson<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj, (_, v) => (typeof v === 'bigint' ? v.toString() : v)));
}

export async function getListService() {
  const plans = await getPlans();
  return serializePlanForJson(plans);
}
