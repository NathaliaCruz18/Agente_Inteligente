import { z } from "zod";

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "La contraseña actual es requerida"),
    new_password: z
      .string()
      .min(6, "La contraseña debe tener al menos 6 caracteres"),
    confirm_new_password: z
      .string()
      .min(6, "La contraseña debe tener al menos 6 caracteres"),
  })
  .refine((data) => data.current_password !== data.new_password, {
    message: "La nueva contraseña no puede ser igual a la actual",
    path: ["new_password"],
  })
  .refine((data) => data.new_password === data.confirm_new_password, {
    message: "Las contraseñas no coinciden",
    path: ["confirm_new_password"],
  });
