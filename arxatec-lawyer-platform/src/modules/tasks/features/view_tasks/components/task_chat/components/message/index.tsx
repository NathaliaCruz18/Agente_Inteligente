import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Button,
} from "arxatec-ui";
import { marked } from "marked";
import { Loader2, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { cn } from "@/utilities";
import { updateTaskMessage } from "../../services";
import type { TaskMessage } from "../../types";
import { ChatMarkdownEditor } from "../send_message/chat_markdown_editor";
import { IconType } from "@/modules/documents/features/view_documents/components/icon_type";
import { formatBytes, handleDownload } from "@/utilities/documents";
import { axiosInstance } from "@/interceptors";
import { FilePreviewSheet } from "@/modules/documents/features/view_documents/components/file_preview_sheet";
import { Download, ExternalLink } from "lucide-react";

interface Props {
  message: TaskMessage;
  isMe: boolean;
  workspaceId: string;
  taskId: string;
  onDelete: (messageId: string) => void;
}

export const Message: React.FC<Props> = ({
  message,
  isMe,
  workspaceId,
  taskId,
  onDelete,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [previewFileId, setPreviewFileId] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    setEditContent(message.content);
  }, [message.content]);

  const { mutateAsync: saveEdit, isPending: isSaving } = useMutation({
    mutationFn: (content: string) =>
      updateTaskMessage(workspaceId, message.id, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task-messages", taskId] });
      setIsEditing(false);
      toast.success("Mensaje actualizado");
    },
    onError: () => {
      toast.error("Error al editar el mensaje");
    },
  });

  const handleSave = () => {
    const trimmed = editContent.trim();
    if (!trimmed) return;
    if (trimmed === message.content) {
      setIsEditing(false);
      return;
    }
    saveEdit(trimmed);
  };

  const handleCancel = () => {
    setEditContent(message.content);
    setIsEditing(false);
  };

  const handlePreview = (fileId: string) => {
    setPreviewFileId(fileId);
    setIsPreviewOpen(true);
  };

  const downloadFile = async (fileId: string, name: string) => {
    try {
      const { data } = await axiosInstance.get(
        `/${workspaceId}/documents/files/${fileId}/download-url`
      );
      if (data.data?.url) {
        handleDownload(data.data.url, name);
      }
    } catch {
      toast.error("Error al descargar archivo");
    }
  };

  if (isEditing) {
    return (
      <div className="flex flex-col gap-2 w-full  animate-in fade-in duration-150">
        <ChatMarkdownEditor
          value={editContent}
          onChange={setEditContent}
          placeholder="Escribe tu mensaje..."
          onSubmit={handleSave}
          onEscape={handleCancel}
          className="bg-background"
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCancel}
                disabled={isSaving}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleSave}
                disabled={isSaving || !editContent.trim()}
              >
                {isSaving && <Loader2 className="size-4 animate-spin" />}
                {isSaving ? "Guardando…" : "Guardar"}
              </Button>
            </>
          }
        />
      </div>
    );
  }

  return (
    <div className="group relative flex items-start w-full transition-all duration-200">
      <div
        className={cn(
          "flex-1 min-w-0 px-2 py-0.5 text-sm prose prose-sm dark:prose-invert max-w-none",
          "prose-p:my-0 prose-headings:my-1 prose-ul:my-1 prose-li:my-0"
        )}
      >
        <div
          dangerouslySetInnerHTML={{
            __html: marked.parse(
              message.content.replace(
                /\[\[@(.*?)\]\]/g,
                '<span class="mention-link not-prose">@$1</span>'
              )
            ),
          }}
        />

        {message.attachments && message.attachments.length > 0 && (
          <div className="flex flex-col gap-1 mt-2 NOT-PROSE">
            {message.attachments.map((file) => (
              <div
                key={file.id}
                onClick={() => handlePreview(file.id)}
                className="flex items-center gap-2 p-1 rounded-md bg-muted transition-colors group/file relative cursor-pointer"
              >
                <div className="size-7 flex items-center justify-center rounded bg-muted/50 border border-border shrink-0">
                  <IconType
                    mimeType={file.mime_type ?? ""}
                    className="size-4"
                  />
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs truncate">{file.name}</span>
                  <span className="text-[10px] leading-3 text-muted-foreground truncate">
                    {formatBytes(file.size ?? 0)}
                  </span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover/file:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="size-7 p-0"
                    onClick={() => handlePreview(file.id)}
                  >
                    <ExternalLink className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="size-7 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadFile(file.id, file.name);
                    }}
                  >
                    <Download className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <FilePreviewSheet
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        id={previewFileId ?? ""}
      />

      {isMe && (
        <div className="absolute right-0 top-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center bg-background/80 backdrop-blur-xs rounded-md border border-border">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="size-6 text-muted-foreground hover:text-foreground"
              >
                <MoreVertical className="size-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setIsEditing(true)}>
                <Pencil className="size-4" /> Editar mensaje
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={() => onDelete(message.id)}
              >
                <Trash2 className="size-4" /> Eliminar mensaje
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
};
