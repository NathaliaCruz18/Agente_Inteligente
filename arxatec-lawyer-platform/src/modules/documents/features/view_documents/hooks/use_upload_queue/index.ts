import { useEffect, useMemo, useRef, useState } from "react";
import { useUploadFile } from "../use_upload_file";
import { UPLOAD_STATUS, useUploadProgressStore } from "@/hooks/use_upload_progress";
import { useFileProcessingStore } from "@/hooks/use_file_processing/store";
import type { View, GetFolderResponse } from "../../types";
import { FILE_PROCESSING_TERMINAL_SET } from "@/types/documents";

export interface Conflict {
  file: File;
  existingFileId: string;
  onResolve: (choice: "replace" | "keep-both" | "cancel") => void;
}

export interface UploadingFile {
  id: string;
  name: string;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
}

const BATCH_CLEANUP_DELAY_MS = 1500;

export const useUploadQueue = () => {
  const [conflict, setConflict] = useState<Conflict | null>(null);
  const [activeBatchIds, setActiveBatchIds] = useState<string[]>([]);
  const batchTimeoutsRef = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {},
  );

  const { uploadFileMutate } = useUploadFile();
  const addUploads = useUploadProgressStore((s) => s.addUploads);
  const setFailed = useUploadProgressStore((s) => s.setFailed);
  const storeFiles = useUploadProgressStore((s) => s.files);
  const processingFiles = useFileProcessingStore((s) => s.files);

  useEffect(() => {
    return () => {
      Object.values(batchTimeoutsRef.current).forEach(clearTimeout);
      batchTimeoutsRef.current = {};
    };
  }, []);

  // Auto-cleanup batches when every file has reached a terminal state
  // (upload failed, or upload succeeded + processing terminal / not tracked).
  useEffect(() => {
    for (const batchId of activeBatchIds) {
      if (batchTimeoutsRef.current[batchId]) continue;

      const entries = Object.values(storeFiles).filter((entry) =>
        entry.localId.startsWith(`${batchId}-`),
      );

      const batchDone =
        entries.length === 0 ||
        entries.every((entry) => {
          if (entry.uploadStatus === UPLOAD_STATUS.UPLOADING) return false;
          if (entry.uploadStatus === UPLOAD_STATUS.FAILED) return true;
          if (!entry.backendFileId) return true;
          const processingEntry = processingFiles[entry.backendFileId];
          if (!processingEntry) return true;
          return FILE_PROCESSING_TERMINAL_SET.has(processingEntry.status);
        });

      if (!batchDone) continue;

      batchTimeoutsRef.current[batchId] = setTimeout(() => {
        setActiveBatchIds((prev) => prev.filter((id) => id !== batchId));
        delete batchTimeoutsRef.current[batchId];
        useUploadProgressStore.getState().removeBatch(batchId);
      }, BATCH_CLEANUP_DELAY_MS);
    }
  }, [activeBatchIds, storeFiles, processingFiles]);

  const uploadingFiles = useMemo<UploadingFile[]>(() => {
    if (activeBatchIds.length === 0) return [];

    return Object.values(storeFiles)
      .filter((entry) =>
        activeBatchIds.some((batchId) =>
          entry.localId.startsWith(`${batchId}-`),
        ),
      )
      .map((entry) => ({
        id: entry.localId,
        name: entry.fileName,
        isPending: entry.uploadStatus === UPLOAD_STATUS.UPLOADING,
        isSuccess: entry.uploadStatus === UPLOAD_STATUS.UPLOADED,
        isError: entry.uploadStatus === UPLOAD_STATUS.FAILED,
      }));
  }, [storeFiles, activeBatchIds]);

  const resolveConflict = (
    file: File,
    existingFileId: string,
  ): Promise<"replace" | "keep-both" | "cancel"> => {
    return new Promise((resolve) => {
      setConflict({
        file,
        existingFileId,
        onResolve: (choice) => {
          setConflict(null);
          resolve(choice);
        },
      });
    });
  };

  const uploadFiles = async (
    files: File[],
    module: View,
    folderId?: string,
    existingFilesData?: GetFolderResponse,
    forceReplaceFileId?: string,
  ) => {
    if (files.length === 0) return;

    const batchId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setActiveBatchIds((prev) => [...prev, batchId]);

    // Single store update for the whole batch (prevents N re-renders → no visual rebote).
    addUploads(
      files.map((file, index) => ({
        localId: `${batchId}-${index}`,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
      })),
    );

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const localId = `${batchId}-${i}`;

      try {
        let isReplacement = !!forceReplaceFileId;
        let existingFileId: string | undefined = forceReplaceFileId;

        if (!isReplacement) {
          const filesInCheck = existingFilesData?.files || [];
          const existing = filesInCheck.find((f) => f.name === file.name);

          if (existing) {
            const choice = await resolveConflict(file, existing.id);

            if (choice === "cancel") {
              setFailed(localId, "Subida cancelada por el usuario");
              continue;
            }

            if (choice === "replace") {
              isReplacement = true;
              existingFileId = existing.id;
            }
          }
        }

        await uploadFileMutate(
          file,
          module,
          folderId,
          isReplacement,
          existingFileId,
          localId,
        );
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Error al subir el archivo";
        setFailed(localId, errorMessage);
      }
    }
  };

  return {
    uploadFiles,
    uploadingFiles,
    conflict,
  };
};
