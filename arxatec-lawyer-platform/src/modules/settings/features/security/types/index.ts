import { z } from "zod";
import { changePasswordSchema } from "../schemas";

export type ChangePasswordSchemaType = z.infer<typeof changePasswordSchema>;
