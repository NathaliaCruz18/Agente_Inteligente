import { z } from 'zod';
import { ACTOR_TYPE } from '../../../../../../types';
import { ASSISTANT_MESSAGES } from '../../../../../../constants';

const existingFileIdsSchema = z.preprocess((val: unknown) => {
  if (val === undefined || val === null || val === '') return undefined;
  if (Array.isArray(val)) {
    return val.filter((item): item is string => typeof item === 'string');
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return undefined;
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === 'string');
      }
    } catch {
      /* single field or comma-separated */
    }
    return trimmed.split(/[\s,]+/).filter(Boolean);
  }
  return undefined;
}, z.array(z.string().uuid()).max(20).optional());

export const CreateSchema = z.object({
  conversation_id: z.string().uuid(ASSISTANT_MESSAGES.CONVERSATION_ID_INVALID_FORMAT_ERROR),
  case_id: z.string().uuid().optional(),
  role: z.nativeEnum(ACTOR_TYPE),
  content: z.string().min(1).max(10000, ASSISTANT_MESSAGES.CONTENT_MAX_LENGTH_ERROR),
  existing_file_ids: existingFileIdsSchema,
});

export type CreateSchemaType = z.infer<typeof CreateSchema>;
