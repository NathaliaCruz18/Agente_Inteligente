import { z } from 'zod';
import { UpdateHourSchema } from './update_hour.schema';

export type UpdateHourRequest = z.infer<typeof UpdateHourSchema>;
