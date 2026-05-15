import { z } from "zod";

export const updateEntitySchema = z
  .object({
    name: z
      .string()
      .min(2, "El nombre debe tener al menos 2 caracteres")
      .max(255, "El nombre no puede exceder 255 caracteres")
      .trim()
      .optional(),

    description: z
      .string()
      .min(1, "La descripción es requerida")
      .max(5000, "La descripción no puede exceder 5000 caracteres")
      .trim()
      .optional(),

    alias: z
      .array(z.string().min(1).max(255).trim())
      .max(50, "No se pueden agregar más de 50 alias")
      .optional(),

    rol: z
      .string()
      .min(1, "El rol es requerido")
      .max(30, "El rol no puede exceder 30 caracteres")
      .trim()
      .optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.description !== undefined ||
      data.alias !== undefined ||
      data.rol !== undefined,
    {
      message: "Debes actualizar al menos un campo",
    }
  );
