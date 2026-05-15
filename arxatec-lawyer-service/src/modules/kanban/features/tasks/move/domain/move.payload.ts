import type { z } from 'zod';
import { MoveSchema } from './move.schema';

export type MovePayload = z.infer<typeof MoveSchema>;
