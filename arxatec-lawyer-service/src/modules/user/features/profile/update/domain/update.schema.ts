import { z } from 'zod';
import { USER_MESSAGES } from '../../../../../../constants';
import { USER_GENDER } from '../../../../../../types';

export const UpdateSchema = z
  .object({
    first_name: z
      .string({ required_error: USER_MESSAGES.FIRST_NAME_REQUIRED_ERROR })
      .trim()
      .min(2, USER_MESSAGES.FIRST_NAME_MIN_LENGTH_ERROR)
      .max(50, USER_MESSAGES.FIRST_NAME_MAX_LENGTH_ERROR)
      .optional(),
    last_name: z
      .string({ required_error: USER_MESSAGES.LAST_NAME_REQUIRED_ERROR })
      .trim()
      .min(2, USER_MESSAGES.LAST_NAME_MIN_LENGTH_ERROR)
      .max(50, USER_MESSAGES.LAST_NAME_MAX_LENGTH_ERROR)
      .optional(),
    phone: z
      .string({ required_error: USER_MESSAGES.PHONE_REQUIRED_ERROR })
      .trim()
      .min(9, USER_MESSAGES.PHONE_MIN_LENGTH_ERROR)
      .max(20, USER_MESSAGES.PHONE_MAX_LENGTH_ERROR)
      .optional(),
    birth_date: z.coerce
      .date({ invalid_type_error: USER_MESSAGES.BIRTH_DATE_INVALID_ERROR })
      .optional(),
    gender: z
      .nativeEnum(USER_GENDER, {
        errorMap: () => ({
          message: USER_MESSAGES.GENDER_INVALID_ERROR,
        }),
      })
      .optional(),
    biography: z
      .string({ required_error: USER_MESSAGES.BIOGRAPHY_REQUIRED_ERROR })
      .trim()
      .min(10, USER_MESSAGES.BIOGRAPHY_MIN_LENGTH_ERROR)
      .max(250, USER_MESSAGES.BIOGRAPHY_MAX_LENGTH_ERROR)
      .optional(),
    license_number: z
      .string({ required_error: USER_MESSAGES.LICENSE_NUMBER_REQUIRED_ERROR })
      .trim()
      .min(1, USER_MESSAGES.LICENSE_NUMBER_MIN_LENGTH_ERROR)
      .max(50, USER_MESSAGES.LICENSE_NUMBER_MAX_LENGTH_ERROR)
      .optional(),
    linkedin: z
      .string({ required_error: USER_MESSAGES.LINKEDIN_REQUIRED_ERROR })
      .trim()
      .min(10, USER_MESSAGES.LINKEDIN_MIN_LENGTH_ERROR)
      .max(250, USER_MESSAGES.LINKEDIN_MAX_LENGTH_ERROR)
      .optional(),
    speciality: z
      .string({ required_error: USER_MESSAGES.SPECIALITY_REQUIRED_ERROR })
      .trim()
      .min(10, USER_MESSAGES.SPECIALITY_MIN_LENGTH_ERROR)
      .max(250, USER_MESSAGES.SPECIALITY_MAX_LENGTH_ERROR)
      .optional(),
    specialty: z
      .string({ required_error: USER_MESSAGES.SPECIALITY_REQUIRED_ERROR })
      .trim()
      .min(10, USER_MESSAGES.SPECIALITY_MIN_LENGTH_ERROR)
      .max(250, USER_MESSAGES.SPECIALITY_MAX_LENGTH_ERROR)
      .optional(),
    experience: z.coerce.number().optional().nullable(),
    address: z.string().trim().optional().nullable(),
    location_lat: z.coerce.number().optional().nullable(),
    location_lng: z.coerce.number().optional().nullable(),
    remove_profile_image: z
      .preprocess((value) => {
        if (value === 'true') return true;
        if (value === 'false') return false;
        return value;
      }, z.boolean())
      .optional(),
  });
