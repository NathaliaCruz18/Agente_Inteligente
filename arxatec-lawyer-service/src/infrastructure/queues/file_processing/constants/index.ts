export const FILE_PROCESSING_STAGES = {
  QUEUED: 'queued',
  TRANSCRIPTION: 'transcription',
  EMBEDDING: 'embedding',
  ENTITIES: 'entities',
  TIMELINE: 'timeline',
  SYNC: 'sync',
} as const;

export const FILE_PROCESSING_STAGE_STATUSES = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  SKIPPED: 'skipped',
} as const;

export const FILE_SOURCES = {
  LOCAL: 'local',
  GOOGLE_DRIVE: 'google_drive',
  ONE_DRIVE: 'one_drive',
} as const;

export const FILE_PROCESSING_QUEUE = {
  NAME: 'file-processing',
} as const;

export const FILE_PROCESSING_QUEUE_JOB = {
  PROCESS_FILE: 'process-file',
} as const;

export const FILE_PROCESSING_QUEUE_EVENTS = {
  ERROR: 'error',
  WAITING: 'waiting',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const;

export const FILE_PROCESSING_SOCKET_EVENTS = {
  STATUS: 'FILE_PROCESSING_STATUS',
  PROGRESS: 'FILE_PROCESSING_PROGRESS',
} as const;

export const FILE_PROCESSING_SOCKET_ROOMS = {
  WORKSPACE_PREFIX: 'workspace',
  CHANNEL: 'file-processing',
} as const;

export const FILE_PROCESSING_STATUSES = {
  QUEUED: 'queued',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  PARTIALLY_COMPLETED: 'partially_completed',
  FAILED: 'failed',
} as const;

export const FILE_PROCESSING_JOB_METADATA = {
  ENQUEUE_FAILED_REASON: 'enqueue_failed',
  QUEUE_STAGE: 'file_processing_queue',
  UNKNOWN_ERROR_MESSAGE: 'Unknown error',
} as const;

export type ProcessingStage = (typeof FILE_PROCESSING_STAGES)[keyof typeof FILE_PROCESSING_STAGES];

export type StageStatus =
  (typeof FILE_PROCESSING_STAGE_STATUSES)[keyof typeof FILE_PROCESSING_STAGE_STATUSES];

export type FileSource = (typeof FILE_SOURCES)[keyof typeof FILE_SOURCES];

export type RemoteFileSource = Exclude<FileSource, typeof FILE_SOURCES.LOCAL>;

export type FileProcessingStatus =
  (typeof FILE_PROCESSING_STATUSES)[keyof typeof FILE_PROCESSING_STATUSES];
