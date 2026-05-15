import { z } from "zod";
import { REFERENCE_CODE_PATH_SAFE_RE } from "../../create_case/utils";

export const updateCaseSchema = z.object({
  title: z.string().min(1, "El título es requerido"),
  description: z
    .string()
    .min(20, "La descripción debe tener al menos 20 caracteres")
    .max(2000, "La descripción no puede tener más de 2000 caracteres"),
  category: z.string().min(1, "La categoría es requerida"),
  urgency: z.string().min(1, "La urgencia es requerida"),
  status: z.string().min(1, "El estado es requerido"),
  contact_id: z.string().min(1, "El ID del contacto es requerido"),
  reference_code: z.preprocess(
    (val) => {
      if (val === undefined || val === null) return undefined;
      if (typeof val !== "string") return val;
      const t = val.trim();
      return t.length === 0 ? undefined : t;
    },
    z
      .string()
      .max(
        50,
        "El código de referencia no puede tener más de 50 caracteres",
      )
      .regex(REFERENCE_CODE_PATH_SAFE_RE, {
        message:
          "Solo letras, números y los símbolos . _ - ~ (sin espacios). Válido para usar en la URL.",
      })
      .optional(),
  ),
});
