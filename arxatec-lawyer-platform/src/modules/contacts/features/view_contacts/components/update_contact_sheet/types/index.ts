import type z from "zod";
import type { updateContactSchema } from "../schemas";

export type UpdateContactSchemaType = z.infer<typeof updateContactSchema>;
