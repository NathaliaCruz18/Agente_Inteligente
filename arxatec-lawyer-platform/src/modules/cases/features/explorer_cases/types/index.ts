import type { Pagination } from "@/types";

export interface CasePublic {
  id: string;
  title: string;
  description: string;
  is_public: boolean;
  created_at: string;
}

export interface CaseAttachmentPublic {
  id: string;
  name: string;
  key: string;
  created_at: string;
  url: string;
}

export interface ExplorerCasesResponse {
  cases: CasePublic[];
  pagination: Pagination;
}

export interface CaseExploreResponse {
  case: CasePublic;
  files: CaseAttachmentPublic[];
}
