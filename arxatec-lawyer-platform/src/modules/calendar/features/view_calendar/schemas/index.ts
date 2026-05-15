import { z } from "zod";
import { convertTo24Hour } from "@/utilities";

export const createEventSchema = z
  .object({
    title: z
      .string()
      .min(1, "El título es requerido")
      .max(100, "El título no puede exceder 100 caracteres"),
    date: z.date({
      message: "La fecha es requerida",
    }),
    start_time: z.string().min(1, "La hora de inicio es requerida"),
    end_time: z.string().min(1, "La hora de fin es requerida"),
    location: z.string().optional(),
    color: z.string().min(1, "Debe seleccionar un color"),
    description: z.string().optional(),
    case_id: z.string().optional(),
    reminder_minutes: z.coerce
      .number()
      .int()
      .positive("Los minutos de recordatorio deben ser mayor a 0")
      .default(30)
      .optional()
      .nullable(),
  })
  .refine(
    (data) => {
      // Convert both times to 24-hour format for proper comparison
      const startTime24 = convertTo24Hour(data.start_time);
      const endTime24 = convertTo24Hour(data.end_time);
      return startTime24 < endTime24;
    },
    {
      message: "La hora de inicio debe ser anterior a la hora de fin",
      path: ["end_time"],
    }
  );
