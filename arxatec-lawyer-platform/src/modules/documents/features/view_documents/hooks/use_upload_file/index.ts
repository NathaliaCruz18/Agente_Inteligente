import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadFile } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { useFileProcessingStore } from "@/hooks/use_file_processing/store";
import {
  PROCESSING_STAGE,
  STAGE_STATUS,
  type StageRecord,
} from "@/hooks/use_file_processing/types/index";
import { useUploadProgressStore, useMigratePlanDialog } from "@/hooks";
import type { Module } from "@/types/documents";
import { FILE_PROCESSING_STATUS } from "@/types/documents";
import { isPlanCapacityError, PLAN_CAPACITY_REASON } from "@/constants";

const buildInitialStages = (): StageRecord[] => [
  {
    stage: PROCESSING_STAGE.QUEUED,
    status: STAGE_STATUS.PROCESSING,
    started_at: new Date().toISOString(),
    message: "Preparing document",
  },
  {
    stage: PROCESSING_STAGE.TRANSCRIPTION,
    status: STAGE_STATUS.PENDING,
  },
  {
    stage: PROCESSING_STAGE.EMBEDDING,
    status: STAGE_STATUS.PENDING,
  },
  {
    stage: PROCESSING_STAGE.ENTITIES,
    status: STAGE_STATUS.PENDING,
  },
  {
    stage: PROCESSING_STAGE.TIMELINE,
    status: STAGE_STATUS.PENDING,
  },
  {
    stage: PROCESSING_STAGE.SYNC,
    status: STAGE_STATUS.PENDING,
  },
];

export const useUploadFile = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useDocumentsParams();

  const setFileStatus = useFileProcessingStore((s) => s.setFileStatus);
  const updateUploadProgress = useUploadProgressStore((s) => s.updateProgress);
  const setUploadCompleted = useUploadProgressStore((s) => s.setCompleted);
  const setUploadFailed = useUploadProgressStore((s) => s.setFailed);
  const openMigratePlan = useMigratePlanDialog((s) => s.open);

  const { mutateAsync, isPending, isError, isSuccess } = useMutation({
    mutationFn: ({
      file,
      module,
      folderId,
      isReplacement,
      fileId,
      onProgress,
    }: {
      file: File;
      module: Module;
      folderId?: string;
      isReplacement?: boolean;
      fileId?: string;
      onProgress?: (progress: number, speed: number) => void;
    }) =>
      uploadFile(
        workspaceId!,
        file,
        module,
        folderId,
        isReplacement,
        fileId,
        onProgress
      ),
  });

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["documents"] });
    queryClient.invalidateQueries({ queryKey: ["file-versions"] });
    queryClient.invalidateQueries({ queryKey: ["storage-quota"] });
    queryClient.invalidateQueries({ queryKey: ["case-documents"] });
  };

  const uploadFileMutate = async (
    file: File,
    module: Module,
    folderId?: string,
    isReplacement?: boolean,
    fileId?: string,
    localId?: string
  ) => {
    const onProgress = localId
      ? (progress: number, speed: number) => {
        updateUploadProgress(localId, progress, speed);
      }
      : undefined;

    try {
      const result = await mutateAsync(
        { file, module, folderId, isReplacement, fileId, onProgress },
        { onSuccess }
      );

      if (localId) {
        setUploadCompleted(localId, result.id);
      }

      if (result?.processing_status === FILE_PROCESSING_STATUS.QUEUED) {
        const existingProcessingEntry =
          useFileProcessingStore.getState().files[result.id];

        if (!existingProcessingEntry) {
          setFileStatus({
            fileId: result.id,
            fileName: result.name,
            status: FILE_PROCESSING_STATUS.QUEUED,
            progress: 0,
            currentStage: PROCESSING_STAGE.QUEUED,
            stages: buildInitialStages(),
            updatedAt: new Date().toISOString(),
          });
        }
      }

      return result;
    } catch (error) {
      if (localId) {
        const errorMessage = error instanceof Error ? error.message : "Error al subir el archivo";
        setUploadFailed(localId, errorMessage);
      }
      if (isPlanCapacityError(error)) {
        openMigratePlan(PLAN_CAPACITY_REASON.STORAGE);
      }
      throw error;
    }
  };

  return {
    uploadFileMutate,
    isPending,
    isError,
    isSuccess,
  };
};
