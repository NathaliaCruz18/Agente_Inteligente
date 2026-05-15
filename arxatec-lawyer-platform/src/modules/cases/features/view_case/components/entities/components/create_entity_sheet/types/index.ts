import type z from "zod";
import type { createEntitySchema } from "../schemas";

export type CreateEntitySchemaType = z.infer<typeof createEntitySchema>;
