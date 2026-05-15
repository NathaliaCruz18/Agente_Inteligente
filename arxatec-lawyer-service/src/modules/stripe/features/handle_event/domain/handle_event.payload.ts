import type { z } from 'zod';
import type { HandleEventSchema } from './handle_event.schema';

export type HandleEventPayload = z.infer<typeof HandleEventSchema>;
