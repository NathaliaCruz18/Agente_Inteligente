import { createCaseSchema } from "../schemas";
import type { infer as zInfer } from "zod";
import type { Pagination, Contact } from "@/types";

/** Fila del listado previo de documentos (solo en cliente hasta crear expediente). */
export type DraftCaseAttachmentRow = {
  clientId: string;
  file: File;
  status: "queued" | "uploading" | "done" | "error";
  progress: number;
  error?: string;
};

/** Payload validado (p. ej. tras preprocess de `reference_code`) */
export type CreateCaseRequest = zInfer<typeof createCaseSchema>;

/**
 * Valores del formulario (RHF). Alineado con el schema; el resolver sigue validando con Zod.
 * `reference_code` es string opcional en UI; el preprocess de Zod sigue aplicándose al enviar.
 */
export type CreateCaseFormValues = {
  title: string;
  description: string;
  category: string;
  urgency: string;
  status: string;
  contact_id: string;
  reference_code?: string;
};

export interface GetContactsResponse {
  contacts: Contact[];
  pagination: Pagination;
}
