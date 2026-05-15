import { useCallback } from "react";

import type { Case } from "@/types";

import type { CreateCaseRequest } from "../../types";
import { createCase } from "../../services";
import { getCase } from "../../../view_case/services";

export function useCreateCase(workspaceId: string | undefined) {
  const createExpediente = useCallback(
    async (payload: CreateCaseRequest): Promise<Case> => {
      if (!workspaceId) {
        throw new Error("No hay workspace");
      }
      return createCase(workspaceId, payload);
    },
    [workspaceId],
  );

  const getDocumentsFolderId = useCallback(
    async (caseId: string): Promise<string> => {
      if (!workspaceId) {
        throw new Error("No hay workspace");
      }
      const detail = await getCase(workspaceId, caseId);
      if (!detail.folder_id) {
        throw new Error("No se encontró la carpeta del expediente");
      }
      return detail.folder_id;
    },
    [workspaceId],
  );

  return { createExpediente, getDocumentsFolderId };
}
