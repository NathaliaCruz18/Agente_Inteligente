import type { Folder, DocumentFile } from "@/types/documents";

export const VIEW = {
  UNIT: "unit",
  CASES: "cases",
  TASKS: "tasks",
  ASSISTANT: "assistant",
  FINANCES: "finances",
  TRASH: "trash",
  GOOGLE_DRIVE: "google-drive",
  ONE_DRIVE: "one-drive",
};

export const SIDEBAR_VIEWS = [VIEW.UNIT, VIEW.TRASH] as const;

export type View = (typeof VIEW)[keyof typeof VIEW];

export interface GetFolderResponse {
  folder: Folder | null;
  folders: Folder[];
  files: DocumentFile[];
}

export interface GetStorageQuotaResponse {
  storage_limit: string;
  storage_used: string;
}
