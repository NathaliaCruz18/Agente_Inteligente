import type { LocationData } from "arxatec-ui";
import { USER_GENDER } from "@/types";
import z from "zod";

export const updateProfileSchema = z.object({
  avatar: z.instanceof(File).optional(),
  remove_profile_image: z.boolean().optional(),
  name: z.string().trim().min(2, "El nombre es requerido").max(50),
  surname: z.string().trim().min(2, "El apellido es requerido").max(50),
  phone: z
    .string()
    .trim()
    .min(9, "El número de celular debe tener al menos 9 caracteres")
    .max(20)
    .optional()
    .or(z.literal("")),
  email: z.string().email("El correo electrónico no es válido").optional(), // Readonly in UI
  gender: z.enum(USER_GENDER).optional(),
  biography: z
    .string()
    .trim()
    .min(10, "La biografía debe tener al menos 10 caracteres")
    .max(250, "La biografía debe tener entre 10 y 250 caracteres")
    .optional()
    .or(z.literal("")),
  license: z
    .string()
    .trim()
    .min(1, "El número de licencia es requerido")
    .max(50)
    .optional()
    .or(z.literal("")),
  linkedin: z
    .string()
    .url("Debe ser una URL válida")
    .optional()
    .or(z.literal("")),
  location: z.custom<LocationData>().optional(),
  experience: z.number().min(1).max(50).optional(),
  speciality: z
    .string()
    .trim()
    .min(10, "La especialidad debe tener al menos 10 caracteres")
    .max(250, "La especialidad debe tener entre 10 y 250 caracteres")
    .optional()
    .or(z.literal("")),
});
