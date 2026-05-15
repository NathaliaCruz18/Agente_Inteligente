import { axiosInstance } from "@/interceptors";
import type { Response, Pagination } from "@/types";
import type { GetLegalDocumentsResponse, LegalDocumentItem } from "../types";

interface NodeLegalDocumentsPayload {
  data: {
    items: LegalDocumentItem[];
  };
  pagination: Pagination;
}

export interface GetLegalDocumentsParams {
  workspace_id: string;
  page: number;
  search?: string;
  legal_area?: string;
  subarea?: string;
  status?: string;
  source?: string;
  jurisdiction?: string;
  language?: string;
}

interface GetLegalDocumentResponse {
  data: LegalDocumentItem;
}

export const getLegalDocument = async (
  workspace_id: string,
  document_id: string
): Promise<LegalDocumentItem> => {
  const { data } = await axiosInstance.get<Response<GetLegalDocumentResponse>>(
    `/${workspace_id}/legal-documents/${document_id}`
  );
  if (!data.data?.data) throw new Error("Documento no encontrado");
  return data.data.data;
};

export const getLegalDocuments = async ({
  workspace_id,
  page,
  search = "",
  legal_area,
  subarea,
  status,
  source,
  jurisdiction,
  language,
}: GetLegalDocumentsParams): Promise<GetLegalDocumentsResponse> => {
  const params = new URLSearchParams();
  params.set("page", page.toString());
  params.set("limit", "20");

  const normalizedSearch = search.trim();
  if (normalizedSearch) params.set("title_contains", normalizedSearch);
  if (legal_area && legal_area !== "all") params.set("legal_area", legal_area);
  if (subarea && subarea !== "all") params.set("subarea", subarea);
  if (status && status !== "all") params.set("status", status);
  if (source && source !== "all") params.set("source", source);
  if (jurisdiction && jurisdiction !== "all")
    params.set("jurisdiction", jurisdiction);
  if (language && language !== "all") params.set("language", language);

  const { data } = await axiosInstance.get<Response<NodeLegalDocumentsPayload>>(
    `/${workspace_id}/legal-documents?${params.toString()}`
  );

  if (!data.data?.data?.items || !data.data?.pagination) {
    throw new Error("No se pudieron obtener los documentos legales");
  }

  return {
    items: data.data.data.items,
    pagination: data.data.pagination,
  };
};
