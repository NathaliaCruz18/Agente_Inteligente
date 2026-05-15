import { type Dispatch, type SetStateAction, useCallback } from "react";
import { toast } from "sonner";

import { useMigratePlanDialog } from "@/hooks";
import {
  isPlanCapacityError,
  PLAN_CAPACITY_REASON,
} from "@/constants";
import { uploadFile } from "@/modules/documents/features/view_documents/services";

import type { DraftCaseAttachmentRow } from "../../types";

/** Filas ya filtradas a `queued`; solo llevan lo necesario para la subida. */
export interface UploadCaseDraftRow {
  clientId: string;
  file: File;
}

export function useUploadCase() {
  const openMigratePlan = useMigratePlanDialog((s) => s.open);

  const uploadDraftsToFolder = useCallback(
    async (
      workspaceId: string,
      folderId: string,
      rows: readonly UploadCaseDraftRow[],
      setAttachments: Dispatch<SetStateAction<DraftCaseAttachmentRow[]>>,
    ): Promise<boolean> => {
      let hadUploadFailures = false;

      const uploadOne = async (clientId: string, file: File) => {
        setAttachments((prev) =>
          prev.map((a) =>
            a.clientId === clientId
              ? {
                  ...a,
                  status: "uploading" as const,
                  progress: 0,
                  error: undefined,
                }
              : a,
          ),
        );
        try {
          await uploadFile(
            workspaceId,
            file,
            "cases",
            folderId,
            false,
            undefined,
            (progress) => {
              setAttachments((prev) =>
                prev.map((a) =>
                  a.clientId === clientId && a.status === "uploading"
                    ? { ...a, progress }
                    : a,
                ),
              );
            },
          );
          setAttachments((prev) =>
            prev.map((a) =>
              a.clientId === clientId
                ? { ...a, status: "done" as const, progress: 100 }
                : a,
            ),
          );
        } catch (error) {
          hadUploadFailures = true;
          if (error instanceof Error && isPlanCapacityError(error)) {
            openMigratePlan(PLAN_CAPACITY_REASON.STORAGE);
          } else {
            toast.error(`Error al subir ${file.name}`);
          }
          const message =
            error instanceof Error ? error.message : "Error al subir";
          setAttachments((prev) =>
            prev.map((a) =>
              a.clientId === clientId
                ? {
                    ...a,
                    status: "error" as const,
                    progress: 0,
                    error: message,
                  }
                : a,
            ),
          );
        }
      };

      await Promise.all(rows.map((row) => uploadOne(row.clientId, row.file)));

      return hadUploadFailures;
    },
    [openMigratePlan],
  );

  return { uploadDraftsToFolder };
}
