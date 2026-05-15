export const UPLOAD_STATUS = {
  UPLOADING: "uploading",
  UPLOADED: "uploaded",
  FAILED: "failed",
} as const;

export type UploadStatus = (typeof UPLOAD_STATUS)[keyof typeof UPLOAD_STATUS];

export interface UploadEntry {
    localId: string;
    fileName: string;
    mimeType: string;
    size: number;
    uploadProgress: number;
    uploadSpeed?: number;
    uploadStatus: UploadStatus;
    backendFileId?: string;
    errorMessage?: string;
    startedAt: string;
}