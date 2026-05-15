import { create } from "zustand";
import type { UploadEntry } from "../types";
import { UPLOAD_STATUS } from "../types";

interface UploadProgressStore {
  files: Record<string, UploadEntry>;
  addUpload: (
    entry: Pick<UploadEntry, "localId" | "fileName" | "mimeType" | "size">
  ) => void;
  addUploads: (
    entries: Array<
      Pick<UploadEntry, "localId" | "fileName" | "mimeType" | "size">
    >
  ) => void;
  updateProgress: (localId: string, progress: number, speed?: number) => void;
  setCompleted: (localId: string, backendFileId: string) => void;
  setFailed: (localId: string, errorMessage?: string) => void;
  remove: (localId: string) => void;
  removeBatch: (batchId: string) => void;
}

export const useUploadProgressStore = create<UploadProgressStore>((set) => ({
  files: {},

  addUpload: ({ localId, fileName, mimeType, size }) => {
    set((state) => ({
      files: {
        ...state.files,
        [localId]: {
          localId,
          fileName,
          mimeType,
          size,
          uploadProgress: 0,
          uploadStatus: UPLOAD_STATUS.UPLOADING,
          startedAt: new Date().toISOString(),
        },
      },
    }));
  },

  addUploads: (entries) => {
    const now = new Date().toISOString();

    set((state) => {
      const next = { ...state.files };

      for (const { localId, fileName, mimeType, size } of entries) {
        next[localId] = {
          localId,
          fileName,
          mimeType,
          size,
          uploadProgress: 0,
          uploadStatus: UPLOAD_STATUS.UPLOADING,
          startedAt: now,
        };
      }

      return { files: next };
    });
  },

  updateProgress: (localId, progress, speed) =>
    set((state) => {
      const existing = state.files[localId];
      if (!existing) return state;

      return {
        files: {
          ...state.files,
          [localId]: {
            ...existing,
            uploadProgress: progress,
            ...(speed !== undefined ? { uploadSpeed: speed } : {}),
          },
        },
      };
    }),

  setCompleted: (localId, backendFileId) =>
    set((state) => {
      const existing = state.files[localId];
      if (!existing) return state;

      return {
        files: {
          ...state.files,
          [localId]: {
            ...existing,
            uploadProgress: 100,
            uploadStatus: UPLOAD_STATUS.UPLOADED,
            backendFileId,
            errorMessage: undefined,
          },
        },
      };
    }),

  setFailed: (localId, errorMessage) =>
    set((state) => {
      const existing = state.files[localId];
      if (!existing) return state;

      return {
        files: {
          ...state.files,
          [localId]: {
            ...existing,
            uploadStatus: UPLOAD_STATUS.FAILED,
            errorMessage,
          },
        },
      };
    }),

  remove: (localId) =>
    set((state) => {
      const { [localId]: _unused, ...rest } = state.files;
      return { files: rest };
    }),

  removeBatch: (batchId) =>
    set((state) => {
      const prefix = `${batchId}-`;
      const next: Record<string, UploadEntry> = {};
      for (const [localId, entry] of Object.entries(state.files)) {
        if (!localId.startsWith(prefix)) {
          next[localId] = entry;
        }
      }
      return { files: next };
    }),
}));
