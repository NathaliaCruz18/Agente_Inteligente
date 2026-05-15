import { z } from 'zod';
import { OnboardingUpdateSchema } from './onboarding_update.schema';

export type OnboardingUpdateRequest = z.infer<typeof OnboardingUpdateSchema>;
