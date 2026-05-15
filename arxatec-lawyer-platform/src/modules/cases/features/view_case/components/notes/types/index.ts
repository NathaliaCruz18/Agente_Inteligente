import type { createNoteSchema, updateNoteSchema } from "../schemas";
import type z from "zod";

export type CreateNoteRequest = z.infer<typeof createNoteSchema>;
export type UpdateNoteRequest = z.infer<typeof updateNoteSchema>;
