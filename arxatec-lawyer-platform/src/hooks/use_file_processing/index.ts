import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { socket } from "@/services/socket";
import { useWorkspaceStore } from "@/store";
import { useFileProcessingStore } from "./store";
import type { FileProcessingEvent, FileProcessingProgress } from "./types/index";
import { FILE_PROCESSING_TERMINAL_SET } from "@/types/documents";

export const useFileProcessing = () => {
    const queryClient = useQueryClient();
    const workspace = useWorkspaceStore((s) => s.workspace);

    const setFileStatus = useFileProcessingStore((s) => s.setFileStatus);
    const updateProgress = useFileProcessingStore((s) => s.updateProgress);

    useEffect(() => {
        if (!workspace?.id) return;

        const emitJoin = () => {
            socket.emit("join_file_processing", workspace.id);
        };

        const handleConnect = () => {
            emitJoin();
        };

        const handleStatus = (event: FileProcessingEvent) => {
            setFileStatus(event);

            if (FILE_PROCESSING_TERMINAL_SET.has(event.status)) {
                queryClient.invalidateQueries({ queryKey: ["documents"] });
                queryClient.invalidateQueries({ queryKey: ["case-documents"] });
                queryClient.invalidateQueries({ queryKey: ["notifications"] });
            }
        };

        const handleProgress = (event: FileProcessingProgress) => {
            updateProgress(
                event.fileId,
                event.progress,
                event.currentStage,
                event.stages,
                event.updatedAt,
            );
        };

        socket.on("connect", handleConnect);
        socket.on("FILE_PROCESSING_STATUS", handleStatus);
        socket.on("FILE_PROCESSING_PROGRESS", handleProgress);

        emitJoin();

        return () => {
            socket.off("connect", handleConnect);
            socket.off("FILE_PROCESSING_STATUS", handleStatus);
            socket.off("FILE_PROCESSING_PROGRESS", handleProgress);
            socket.emit("leave_file_processing", workspace.id);
        };
    }, [workspace?.id, queryClient, setFileStatus, updateProgress]);

    return {};
};
