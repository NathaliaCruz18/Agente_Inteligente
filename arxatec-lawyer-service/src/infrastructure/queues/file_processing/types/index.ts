import type { ModuleFiles } from '../../../../types/documents';
import type { FileProcessingStatus, FileSource, ProcessingStage, StageStatus } from '../constants';
import type { AiAction, AiProvider } from '../../../../types/assistant';

export interface StageRecord {
  stage: ProcessingStage;
  status: StageStatus;
  started_at?: string;
  completed_at?: string;
  message?: string;
  warning?: string;
  error?: string;
}

export interface ProcessingMetadata {
  current_stage?: ProcessingStage;
  progress?: number;
  started_at?: string;
  completed_at?: string;
  warnings?: string[];
  error?: string | null;
  stages: StageRecord[];
}

export interface FileProcessingNotificationMetadata {
  file_id: string;
  file_name: string;
  workspace_id: string;
  status: FileProcessingStatus;
  updated_at: string;
  source: FileSource;
}

export interface FileProcessingJobData {
  fileId: string;
  fileKey: string;
  fileName: string;
  mimeType: string;
  workspaceId: string;
  userId: string;
  caseId?: string;
  folderId?: string;
  module: ModuleFiles;
  source?: FileSource;
  notificationId?: string;
}

export interface AssistantBillableUsage {
  action: AiAction;
  provider: AiProvider;
  model: string;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
}

export interface AssistantFileIngestData {
  ids: string[];
  count: number;
  entities_sync_ok: boolean;
  timeline_sync_ok: boolean;
  warnings: string[];
  usage: AssistantBillableUsage[];
}

export interface AssistantFileIngestHttpResponse {
  data?: AssistantFileIngestData;
}