import { cn, mimeFromFileName } from "@/utilities";
import { IconType } from "@/modules/documents/features/view_documents/components/icon_type";
import { FileSimplePreviewSheet } from "@/modules/documents/features/view_documents/components/file_simple_preview_sheet";
import { FilePreviewSheet } from "@/modules/documents/features/view_documents/components/file_preview_sheet";
import { deleteFile } from "@/modules/documents/features/view_documents/services";
import { ActionButtons, MessageTextarea } from "./components";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button, ScrollArea, ScrollBar } from "arxatec-ui";
import { XIcon } from "lucide-react";
import { toast } from "sonner";
import { useAssistantParams } from "@/modules/assistant/hooks";
import { useSendMessageAssistantContext } from "../../context/hooks";
import type { AssistantWorkspaceFileRef } from "../../context/types";

export const MessageForm: React.FC = () => {
  const { workspaceId } = useAssistantParams();
  const queryClient = useQueryClient();
  const {
    onSubmit,
    handleSubmit,
    errors,
    onFocus,
    selectedFiles,
    setSelectedFiles,
    selectedWorkspaceFiles,
    setSelectedWorkspaceFiles,
  } = useSendMessageAssistantContext();

  const {
    mutateAsync: deleteWorkspaceAttachmentAsync,
    isPending: isDeletingWorkspace,
  } = useMutation({
    mutationFn: async (fileId: string) => {
      if (!workspaceId) throw new Error("Workspace no disponible");
      await deleteFile(workspaceId, fileId);
    },
    onSuccess: (_, fileId) => {
      setSelectedWorkspaceFiles((prev) =>
        prev.filter((p) => p.id !== fileId),
      );
      setPreviewWorkspaceFileId((cur) => {
        if (cur === fileId) {
          setPreviewOpen(false);
          return null;
        }
        return cur;
      });
      void queryClient.invalidateQueries({ queryKey: ["documents"] });
      void queryClient.invalidateQueries({ queryKey: ["storage-quota"] });
    },
  });

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [previewWorkspaceFileId, setPreviewWorkspaceFileId] = useState<
    string | null
  >(null);

  const submitMessage = handleSubmit(onSubmit);

  const handleOpenPreview = (file: File) => {
    setPreviewWorkspaceFileId(null);
    setPreviewFile(file);
    setPreviewOpen(true);
  };

  const handleOpenWorkspacePreview = (fileId: string) => {
    setPreviewFile(null);
    setPreviewWorkspaceFileId(fileId);
    setPreviewOpen(true);
  };

  const hasAttachments =
    selectedFiles.length > 0 || selectedWorkspaceFiles.length > 0;

  return (
    <>
      <form
        className={cn(
          "flex flex-col gap-2 bg-card/80 backdrop-blur-md transition-all border rounded-md py-2",
          errors.content && "border-rose-500/10",
          onFocus && "ring-ring/50 ring-[3px]"
        )}
        onSubmit={submitMessage}
      >
        {hasAttachments && (
          <ScrollArea className="w-full">
            <div className="flex gap-1 mb-1 px-2">
              {selectedWorkspaceFiles.map((wf: AssistantWorkspaceFileRef) => (
                <div
                  key={wf.id}
                  className="flex rounded-md border border-border bg-muted/70 py-1 pl-1 pr-3 text-xs max-w-[240px] relative group cursor-pointer gap-1.5 items-center hover:bg-muted transition-colors"
                  onClick={() => handleOpenWorkspacePreview(wf.id)}
                  title={wf.name}
                >
                  <div className="flex items-center justify-center rounded-md bg-border p-1 size-7">
                    <IconType mimeType={mimeFromFileName(wf.name)} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="truncate text-sm">{wf.name}</span>
                  </div>
                  <Button
                    type="button"
                    disabled={isDeletingWorkspace}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!workspaceId) {
                        toast.error("No se puede eliminar sin workspace");
                        return;
                      }
                      void toast.promise(deleteWorkspaceAttachmentAsync(wf.id), {
                        loading: "Eliminando archivo del espacio…",
                        success: "Archivo eliminado del espacio",
                        error:
                          "No se pudo eliminar el archivo. Si ya no existe, actualiza la página.",
                      });
                    }}
                    variant="secondary"
                    size="sm"
                    className="size-6 absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Eliminar archivo del espacio y del mensaje"
                  >
                    <XIcon className="size-3" />
                  </Button>
                </div>
              ))}
              {selectedFiles.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex rounded-md border border-border bg-muted/70 py-1 pl-1 pr-3 text-xs max-w-[240px] relative group cursor-pointer gap-1.5 items-center hover:bg-muted transition-colors"
                  onClick={() => handleOpenPreview(file)}
                  title={file.name}
                >
                  <div className="flex items-center justify-center rounded-md  bg-border p-1 size-7">
                    <IconType
                      mimeType={file.type || "application/octet-stream"}
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="truncate text-sm">{file.name}</span>
                  </div>
                  <Button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();

                      setSelectedFiles((prev) =>
                        prev.filter((_, i) => i !== index)
                      );
                    }}
                    variant="secondary"
                    size="sm"
                    className="size-6 absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Eliminar archivo adjunto"
                  >
                    <XIcon className="size-3" />
                  </Button>
                </div>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        )}
        <MessageTextarea />
        <ActionButtons />
      </form>
      <p className="text-sm text-muted-foreground text-center mt-4">
        Tus conversaciones no se utilizan para entrenar nuestros modelos.
        Arxatec es una IA y puede cometer errores.
      </p>

      <FileSimplePreviewSheet
        open={previewOpen && !!previewFile && !previewWorkspaceFileId}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewOpen(false);
            setPreviewFile(null);
          }
        }}
        file={previewFile}
      />
      {previewWorkspaceFileId ? (
        <FilePreviewSheet
          open={previewOpen}
          onOpenChange={(open) => {
            setPreviewOpen(open);
            if (!open) setPreviewWorkspaceFileId(null);
          }}
          id={previewWorkspaceFileId}
        />
      ) : null}
    </>
  );
};
