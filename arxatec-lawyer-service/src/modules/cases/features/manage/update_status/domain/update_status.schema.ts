import { z } from 'zod';
import { CASES_MANAGE_MESSAGES } from '../../../../../../constants';
import { CASE_STATUS } from '../../../../../../types';

export const UpdateStatusParamsSchema = z.object({
  id: z.string().uuid(CASES_MANAGE_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR),
});

export const UpdateStatusSchema = z.object({
  status: z.nativeEnum(CASE_STATUS, {
    errorMap: () => ({ message: CASES_MANAGE_MESSAGES.STATUS_INVALID_ERROR }),
  }),
  note: z.string().max(255, CASES_MANAGE_MESSAGES.NOTE_MAX_LENGTH_ERROR).optional(),
});
