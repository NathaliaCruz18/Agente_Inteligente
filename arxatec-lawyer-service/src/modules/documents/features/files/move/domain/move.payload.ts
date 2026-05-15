import type { z } from 'zod';
import type { MoveSchema } from './move.schema';

export type MovePayload = z.infer<typeof MoveSchema>;
