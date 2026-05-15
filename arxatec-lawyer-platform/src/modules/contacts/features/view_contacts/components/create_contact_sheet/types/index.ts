import type z from "zod";
import type { createContactSchema } from "../schemas";

export type CreateContactSchemaType = z.infer<typeof createContactSchema>;
