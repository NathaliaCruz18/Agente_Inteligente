import { updateCaseSchema } from "../schemas";
import type { infer as zInfer } from "zod";
import type { Pagination, Contact } from "@/types";

/** Payload validado enviado al API */
export type UpdateCaseRequest = zInfer<typeof updateCaseSchema>;

export type UpdateCaseFormValues = {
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
