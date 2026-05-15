import type { Pagination, Space } from "@/types";

export interface GetSpacesResponse {
  spaces: Space[];
  pagination: Pagination;
}
