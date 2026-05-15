import { useState, useRef, useCallback } from "react";
import type { View } from "../../../../types";
import type { SelectedDocumentItem } from "../../context/types";
import { importSingleFile, importSingleFolder } from "../../services";
import type { ImportedFileResult } from "../../services";

export interface ImportingItem {
  id: string;
  name: string;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
}

export interface StartImportParams {
  workspaceId: string;
  view: View;
  targetFolderId: string;
  googleAccountId?: string;
  microsoftAccountId?: string;
  onImportSuccess?: (imported: ImportedFileResult[]) => void;
}

export const useImportQueue = () => {
  const [importingItems, setImportingItems] = useState<ImportingItem[]>([]);
  const queueRef = useRef<number>(0);

  const startImport = useCallback(
    async (
      items: (SelectedDocumentItem & { name: string })[],
      params: StartImportParams,
    ) => {
      if (items.length === 0) return;

      const batchId = Date.now();
      const initial: ImportingItem[] = items.map((item, index) => ({
        id: `${batchId}-${index}`,
        name: item.name,
        isPending: true,
        isError: false,
        isSuccess: false,
      }));

      setImportingItems((prev) => [...prev, ...initial]);
      queueRef.current += items.length;

      let hasSuccess = false;
      const allImported: ImportedFileResult[] = [];

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const itemId = `${batchId}-${i}`;

        try {
          if (item.kind === "folder") {
            const imported = await importSingleFolder({
              workspaceId: params.workspaceId,
              view: params.view,
              targetFolderId: params.targetFolderId,
              folderId: item.id,
              googleAccountId: params.googleAccountId,
              microsoftAccountId: params.microsoftAccountId,
            });
            allImported.push(...imported);
          } else {
            const imported = await importSingleFile({
              workspaceId: params.workspaceId,
              view: params.view,
              targetFolderId: params.targetFolderId,
              fileId: item.id,
              googleAccountId: params.googleAccountId,
              microsoftAccountId: params.microsoftAccountId,
            });
            allImported.push(...imported);
          }

          hasSuccess = true;
          setImportingItems((prev) =>
            prev.map((it) =>
              it.id === itemId
                ? { ...it, isPending: false, isSuccess: true }
                : it,
            ),
          );
        } catch {
          setImportingItems((prev) =>
            prev.map((it) =>
              it.id === itemId
                ? { ...it, isPending: false, isError: true }
                : it,
            ),
          );
        } finally {
          queueRef.current -= 1;
          if (queueRef.current === 0) {
            if (hasSuccess) {
              params.onImportSuccess?.(allImported);
            }
            setTimeout(() => setImportingItems([]), 1000);
          }
        }
      }
    },
    [],
  );

  return { importingItems, startImport };
};
