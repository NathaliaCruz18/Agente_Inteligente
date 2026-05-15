import { z } from "zod";

export const sendAssistantMessageSchema = z.object({
  content: z
    .string()
    .min(1, "El mensaje es requerido")
    .max(1000, "El mensaje no puede tener más de 1000 caracteres"),
});
