import z from "zod";

export const getPublicSchema = z.object({
  id: z.string().uuid(),
});
