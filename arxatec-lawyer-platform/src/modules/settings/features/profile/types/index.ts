import type { USER_GENDER } from "@/types";
import type z from "zod";
import type { updateProfileSchema } from "../schemas";

export type UpdateProfileSchemaType = z.infer<typeof updateProfileSchema>;

export interface GetAllResponse {
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  gender:
    | typeof USER_GENDER.MALE
    | typeof USER_GENDER.FEMALE
    | typeof USER_GENDER.UNSPECIFIED
    | null;
  biography: string | null;
  license_number: string | null;
  linkedin: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  specialty: string | null;
  experience: number | null;
  birth_date: Date | null;
  profile_image: string | null;
}
