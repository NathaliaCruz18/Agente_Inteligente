import { z } from 'zod';
import { GetCaseEventsSchema } from './get_case_events.schema';
import { EventResume } from '../../../../../types';

export type GetCaseEventsRequest = z.infer<typeof GetCaseEventsSchema>;

export type GetCaseEventsResponse = EventResume[];
