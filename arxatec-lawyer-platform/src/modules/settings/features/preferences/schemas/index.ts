import { z } from "zod";
import { Country, Theme } from "@/types/user";

export const preferencesFormSchema = z.object({
  country: z.nativeEnum(Country, {
    error: "Selecciona un país",
  }),
  theme: z.nativeEnum(Theme, {
    error: "Selecciona un tema",
  }),
  timezone: z.union([
    z
      .string()
      .trim()
      .transform((v) => v || null),
    z.null(),
  ]),
});

export type PreferencesFormSchemaType = z.infer<typeof preferencesFormSchema>;
