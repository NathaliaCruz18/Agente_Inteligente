import { z } from 'zod';
import { TakeSchema } from './take.schema';

export type TakeRequest = z.infer<typeof TakeSchema>;

