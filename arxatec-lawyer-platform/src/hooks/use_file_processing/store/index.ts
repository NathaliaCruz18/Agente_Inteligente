import { create } from "zustand";
import type {
    FileProcessingEvent,
    ProcessingStage,
    StageRecord,
} from "../types";
import {
    PROCESSING_STAGE_ORDER,
    STAGE_STATUS,
} from "../types";
import {
    FILE_PROCESSING_STATUS,
    FILE_PROCESSING_TERMINAL_SET,
    type FileProcessingStatus,
} from "@/types/documents";

const TERMINAL_STATUSES = FILE_PROCESSING_TERMINAL_SET;

const STATUS_PRIORITY: Record<FileProcessingStatus, number> = {
    [FILE_PROCESSING_STATUS.QUEUED]: 0,
    [FILE_PROCESSING_STATUS.PROCESSING]: 1,
    [FILE_PROCESSING_STATUS.COMPLETED]: 2,
    [FILE_PROCESSING_STATUS.PARTIALLY_COMPLETED]: 2,
    [FILE_PROCESSING_STATUS.FAILED]: 2,
};

const STAGE_STATUS_PRIORITY: Record<StageRecord["status"], number> = {
    [STAGE_STATUS.PENDING]: 0,
    [STAGE_STATUS.PROCESSING]: 1,
    [STAGE_STATUS.COMPLETED]: 2,
    [STAGE_STATUS.SKIPPED]: 2,
    [STAGE_STATUS.FAILED]: 2,
};

function mergeStages(
    existingStages: StageRecord[] = [],
    incomingStages: StageRecord[] = [],
): StageRecord[] {
    const stageMap = new Map<ProcessingStage, StageRecord>();

    for (const stage of existingStages) {
        stageMap.set(stage.stage, stage);
    }

    for (const incoming of incomingStages) {
        const current = stageMap.get(incoming.stage);

        if (!current) {
            stageMap.set(incoming.stage, incoming);
            continue;
        }

        const shouldReplace =
            STAGE_STATUS_PRIORITY[incoming.status] >= STAGE_STATUS_PRIORITY[current.status];

        if (shouldReplace) {
            stageMap.set(incoming.stage, {
                ...current,
                ...incoming,
            });
        }
    }

    return [...PROCESSING_STAGE_ORDER]
        .map((stage) => stageMap.get(stage))
        .filter((item): item is StageRecord => Boolean(item));
}

interface FileProcessingStore {
    files: Record<string, FileProcessingEvent>;
    setFileStatus: (event: FileProcessingEvent) => void;
    updateProgress: (
        fileId: string,
        progress: number,
        currentStage?: ProcessingStage,
        stages?: StageRecord[],
        updatedAt?: string,
    ) => void;
    removeFile: (fileId: string) => void;
    clear: () => void;
}

export const useFileProcessingStore = create<FileProcessingStore>((set) => ({
    files: {},

    setFileStatus: (event) =>
        set((state) => {
            const existing = state.files[event.fileId];

            if (
                existing &&
                STATUS_PRIORITY[event.status] < STATUS_PRIORITY[existing.status]
            ) {
                return state;
            }

            const mergedStages = mergeStages(existing?.stages ?? [], event.stages ?? []);

            const merged: FileProcessingEvent = {
                fileId: event.fileId,
                fileName: event.fileName || existing?.fileName || "",
                status:
                    existing && STATUS_PRIORITY[existing.status] > STATUS_PRIORITY[event.status]
                        ? existing.status
                        : event.status,
                progress:
                    event.progress !== undefined
                        ? event.progress
                        : existing?.progress ?? 0,
                currentStage:
                    event.currentStage !== undefined
                        ? event.currentStage
                        : existing?.currentStage,
                stages: mergedStages,
                error:
                    event.error !== undefined ? event.error : existing?.error ?? null,
                updatedAt: event.updatedAt || new Date().toISOString(),
            };

            return {
                files: {
                    ...state.files,
                    [event.fileId]: merged,
                },
            };
        }),

    updateProgress: (fileId, progress, currentStage, stages, updatedAt) =>
        set((state) => {
            const existing = state.files[fileId];
            const now = updatedAt || new Date().toISOString();

            if (!existing) {
                return {
                    files: {
                        ...state.files,
                        [fileId]: {
                            fileId,
                            fileName: "",
                            status: FILE_PROCESSING_STATUS.PROCESSING,
                            progress,
                            ...(currentStage !== undefined ? { currentStage } : {}),
                            stages: stages ?? [],
                            error: null,
                            updatedAt: now,
                        },
                    },
                };
            }

            if (TERMINAL_STATUSES.has(existing.status)) {
                return state;
            }

            return {
                files: {
                    ...state.files,
                    [fileId]: {
                        ...existing,
                        progress,
                        ...(currentStage !== undefined ? { currentStage } : {}),
                        ...(stages !== undefined
                            ? { stages: mergeStages(existing.stages, stages) }
                            : {}),
                        updatedAt: now,
                    },
                },
            };
        }),

    removeFile: (fileId) =>
        set((state) => {
            const { [fileId]: _, ...rest } = state.files;
            return { files: rest };
        }),

    clear: () => set({ files: {} }),
}));