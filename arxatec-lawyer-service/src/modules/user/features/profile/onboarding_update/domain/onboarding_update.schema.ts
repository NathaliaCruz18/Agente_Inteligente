import { z } from 'zod';
import { LAWYER_MESSAGES } from '../../../../../../constants';

export const OnboardingUpdateSchema = z.object({
  license_number: z.string().trim(),
  biography: z.string().trim(),
  phone: z.string().trim().optional().nullable(),

  linkedin: z.string().url({ message: LAWYER_MESSAGES.LAWYER_URL_INVALID_FORMAT_ERROR }).optional(),
  experience: z.coerce.number().int().min(0).optional(),

  address: z.string().trim().optional().nullable(),
  location_lat: z.coerce.number().optional().nullable(),
  location_lng: z.coerce.number().optional().nullable(),
});
