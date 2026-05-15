import { z } from 'zod';
import { DeleteTagParamsSchema } from './delete.schema';

export type DeleteTagParams = z.infer<typeof DeleteTagParamsSchema>;
