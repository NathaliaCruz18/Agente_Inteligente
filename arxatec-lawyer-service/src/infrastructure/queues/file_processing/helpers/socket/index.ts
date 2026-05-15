import { io } from '../../../../../config';
import { FILE_PROCESSING_SOCKET_EVENTS, FILE_PROCESSING_SOCKET_ROOMS } from '../../constants';
import type { FileProcessingStatus, FileSource } from '../../constants';
import type { ProcessingMetadata } from '../../types';

export function buildWorkspaceFileProcessingRoom(workspaceId: string): string {
  return `${FILE_PROCESSING_SOCKET_ROOMS.WORKSPACE_PREFIX}:${workspaceId}:${FILE_PROCESSING_SOCKET_ROOMS.CHANNEL}`;
}

export function emitStatus(
  workspaceId: string,
  fileId: string,
  fileName: string,
  status: FileProcessingStatus,
  metadata: ProcessingMetadata,
  source: FileSource,
) {
  io.to(buildWorkspaceFileProcessingRoom(workspaceId)).emit(FILE_PROCESSING_SOCKET_EVENTS.STATUS, {
    fileId,
    fileName,
    status,
    source,
    progress: metadata.progress ?? 0,
    currentStage: metadata.current_stage,
    stages: metadata.stages,
    error: metadata.error,
    warnings: metadata.warnings ?? [],
    updatedAt: new Date().toISOString(),
  });
}

export function emitProgress(
  workspaceId: string,
  fileId: string,
  metadata: ProcessingMetadata,
  source: FileSource,
) {
  io.to(buildWorkspaceFileProcessingRoom(workspaceId)).emit(
    FILE_PROCESSING_SOCKET_EVENTS.PROGRESS,
    {
      fileId,
      source,
      progress: metadata.progress ?? 0,
      currentStage: metadata.current_stage,
      stages: metadata.stages,
      warnings: metadata.warnings ?? [],
      updatedAt: new Date().toISOString(),
    },
  );
}
