import { buildWorkspaceApiPath } from "../config/apiUrls";
import { lawyerApiFetch, parseLawyerApiJson } from "./lawyerApiFetch";

export type WordAgentCaseSummary = {
  id: string;
  reference_code: string;
  title: string;
  status: string;
};

export type GetCasesPage = {
  cases: WordAgentCaseSummary[];
  pagination: { page: number; total_pages: number; total: number };
};

/** GET /api/v1/:workspace_id/cases/manage — mismo endpoint que CaseSelect en lawyer-platform. */
export async function getWorkspaceCases(params: {
  apiBaseUrl: string;
  workspaceId: string;
  accessToken: string;
  page?: number;
  search?: string;
}): Promise<GetCasesPage> {
  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("limit", "20");
  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  const url = `${buildWorkspaceApiPath(params.apiBaseUrl, params.workspaceId, "/cases/manage")}?${query.toString()}`;
  const response = await lawyerApiFetch(url, {
    method: "GET",
    accessToken: params.accessToken,
  });
  return parseLawyerApiJson<GetCasesPage>(response);
}
