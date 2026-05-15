import { z } from 'zod';
import { PLANS_MESSAGES } from '../../../../../../constants';

export const GetListSchema = z.object({
  plan_id: z.string().uuid(PLANS_MESSAGES.PLAN_ID_INVALID_FORMAT_ERROR),
});
