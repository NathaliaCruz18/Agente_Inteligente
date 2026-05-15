import { z } from "zod";

export const createNoteSchema = z.object({
  title: z.string().optional(),
  content: z.string().min(1, "El contenido es requerido"),
});

export const updateNoteSchema = z.object({
  title: z.string().optional(),
  content: z.string().min(1, "El contenido es requerido"),
});
