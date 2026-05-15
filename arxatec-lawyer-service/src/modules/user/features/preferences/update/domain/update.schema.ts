import { z } from 'zod';
import { COUNTRY, THEME } from '../../../../../../types';

const ThemeEnum = z.nativeEnum(THEME);
const CountryEnum = z.nativeEnum(COUNTRY);

export const UpdatePreferencesSchema = z
  .object({
    country: CountryEnum.optional(),
    theme: ThemeEnum.optional(),
    timezone: z.string().trim().optional().nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });
