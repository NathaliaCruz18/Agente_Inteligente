import type z from "zod";
import type { updateEntitySchema } from "../schemas";

export type UpdateEntitySchemaType = z.input<typeof updateEntitySchema>;

export interface Entity {
  id: string;
  name: string;
  description: string;
  alias: string[];
  rol: string;
  created_at: string;
  updated_at: string;
}
