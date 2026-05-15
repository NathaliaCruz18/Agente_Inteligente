import { z } from "zod";

export const updateContactSchema = z
  .object({
    avatar: z.instanceof(File).optional(),
    remove_avatar: z.boolean().optional(),
    full_name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    email: z.string().optional(),
    phone: z.string().optional(),
    dni: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    const email = val.email?.trim();
    if (email && !z.string().email().safeParse(email).success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El correo electrónico no es válido",
        path: ["email"],
      });
    }
    const phone = val.phone?.trim();
    if (phone) {
      if (phone.length < 7) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "El teléfono debe tener al menos 7 caracteres",
          path: ["phone"],
        });
      } else if (phone.length > 15) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "El teléfono no puede superar 15 caracteres",
          path: ["phone"],
        });
      }
    }
    const dni = val.dni?.trim();
    if (dni && dni.length !== 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El DNI debe tener exactamente 8 caracteres",
        path: ["dni"],
      });
    }
  });
