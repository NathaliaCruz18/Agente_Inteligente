import type { Pagination } from "@/types";
import type { Contact } from "@/types/contacts";

export interface GetContactsResponse {
  contacts: Contact[];
  pagination: Pagination;
}
