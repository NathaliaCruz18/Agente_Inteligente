export const FileType = {
  FILE: "file",
  FOLDER: "folder",
};

export const MODULE = {
  CASES: "cases",
  UNIT: "unit",
  TASKS: "tasks",
  ASSISTANT: "assistant",
};

export type Module = (typeof MODULE)[keyof typeof MODULE];

export type FileType = (typeof FileType)[keyof typeof FileType];

export interface Folder {
  id: string;
  name: string;
  user_id: string;
  parent_id: null | string;
  created_at: string;
  updated_at: string;
  archived: boolean;
}

export const FILE_PROCESSING_STATUS = {
  QUEUED: "queued",
  PROCESSING: "processing",
  COMPLETED: "completed",
  PARTIALLY_COMPLETED: "partially_completed",
  FAILED: "failed",
} as const;

export type FileProcessingStatus =
  (typeof FILE_PROCESSING_STATUS)[keyof typeof FILE_PROCESSING_STATUS];

export const FILE_PROCESSING_UI_STATUS = {
  UPLOADING: "uploading",
} as const;

export type FileProcessingDisplayStatus =
  | FileProcessingStatus
  | (typeof FILE_PROCESSING_UI_STATUS)[keyof typeof FILE_PROCESSING_UI_STATUS];

export const FILE_PROCESSING_TERMINAL_STATUSES: readonly FileProcessingStatus[] =
  [
    FILE_PROCESSING_STATUS.COMPLETED,
    FILE_PROCESSING_STATUS.PARTIALLY_COMPLETED,
    FILE_PROCESSING_STATUS.FAILED,
  ];

export const FILE_PROCESSING_STATUS_SET = new Set<FileProcessingStatus>(
  Object.values(FILE_PROCESSING_STATUS) as FileProcessingStatus[]
);

export const FILE_PROCESSING_TERMINAL_SET = new Set<FileProcessingStatus>(
  FILE_PROCESSING_TERMINAL_STATUSES
);

export const isFileProcessingStatus = (
  value: unknown
): value is FileProcessingStatus =>
  typeof value === "string" &&
  FILE_PROCESSING_STATUS_SET.has(value as FileProcessingStatus);

export interface FileProcessingMetadata {
  reason?: string;
  message?: string;
  stage?: string;
  [key: string]: unknown;
}

export interface DocumentFile {
  id: string;
  name: string;
  user_id: string;
  mime_type: string;
  size: number;
  key: string;
  starred: boolean;
  archived: boolean;
  created_at: string;
  updated_at: string;
  processing_status?: FileProcessingStatus;
  processing_metadata?: FileProcessingMetadata | null;
}

export interface DocumentBlock {
  id: string;
  file_id: string;
  schema: unknown;
  version: number;
  created_at: string;
  updated_at: string;
}

export type DocumentSchema = Record<string, unknown>;

export const ARXATEC_DOC_MIME_TYPE = "application/vnd.arxatec.document+json";

export interface FileAsset {
  id: string;
  file_id: string;
  workspace_id: string;
  url: string;
  key: string;
  name: string | null;
  size: number | null;
  mime_type: string | null;
  created_at: string;
  updated_at: string;
}
