import type { Entity, Pagination } from "@/types";

export interface GetEntitiesResponse {
  entities: Entity[];
  pagination: Pagination;
}
