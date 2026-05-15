import { z } from 'zod';
import { CASE_ENTITY_MESSAGES } from '../../../../../../constants';

export const DeleteSchema = z.object({
  case_id: z.string().uuid(CASE_ENTITY_MESSAGES.CASE_ID_INVALID_FORMAT),
  entity_id: z.string().uuid(CASE_ENTITY_MESSAGES.CASE_ENTITY_ID_INVALID_FORMAT),
});
