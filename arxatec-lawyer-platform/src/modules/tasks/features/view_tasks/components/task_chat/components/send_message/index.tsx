import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  EmojiPicker,
  EmojiPickerContent,
  EmojiPickerFooter,
  EmojiPickerSearch,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ScrollArea,
} from "arxatec-ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { sendTaskMessage } from "../../services";
import { getMembers } from "@/modules/settings/features/members/service";
import { uploadTaskAttachment } from "@/modules/tasks/features/view_tasks/services";
import { useTasksParams } from "@/modules/tasks/hooks";
import {
  HardDrive,
  Loader2,
  Paperclip,
  SendHorizontal,
  SmilePlus,
  Upload,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  ChatMarkdownEditor,
  type ChatMarkdownEditorRef,
} from "./chat_markdown_editor";
import { FileSimplePreviewSheet } from "@/modules/documents/features/view_documents/components/file_simple_preview_sheet";

interface Props {
  taskId: string;
}

type ChatFormValues = {
  content: string;
};

export const SendMessage: React.FC<Props> = ({ taskId }) => {
  const { workspaceId } = useTasksParams();
  const queryClient = useQueryClient();
  const editorRef = useRef<ChatMarkdownEditorRef>(null);

  const { data: members = [] } = useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: () => getMembers(workspaceId!),
    enabled: !!workspaceId,
  });

  const {
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm<ChatFormValues>({
    defaultValues: {
      content: "",
    },
  });

  const { mutateAsync } = useMutation({
    mutationFn: (args: { content: string; file_ids?: string[] }) =>
      sendTaskMessage(workspaceId!, taskId, args.content, args.file_ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task-messages", taskId] });
    },
  });

  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePreviewFile = (file: File) => {
    setPreviewFile(file);
    setIsPreviewOpen(true);
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setStagedFiles((prev) => [...prev, ...files]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeStagedFile = (index: number) => {
    setStagedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: ChatFormValues) => {
    const content = data.content.trim();
    if (!content && stagedFiles.length === 0) return;

    try {
      setIsUploading(true);
      const fileIds: string[] = [];

      for (const file of stagedFiles) {
        const res = await uploadTaskAttachment(workspaceId!, taskId, file);
        if (res?.id) {
          fileIds.push(res.id);
        }
      }

      await mutateAsync({ content, file_ids: fileIds });

      reset({ content: "" });
      setStagedFiles([]);
      editorRef.current?.clearContent();

      if (fileIds.length > 0) {
        queryClient.invalidateQueries({ queryKey: ["task", taskId] });
        queryClient.invalidateQueries({ queryKey: ["columns"] });
      }
    } catch (error) {
      console.error(error);
      toast.error("Error al enviar");
    } finally {
      setIsUploading(false);
    }
  };

  const onEmojiSelect = (emoji: string) => {
    editorRef.current?.insertContent(emoji);
  };

  const handleSoonToast = () => {
    toast.info("Próximamente disponible", {
      description:
        "Actualmente estamos trabajando en esta funcionalidad, pronto estará disponible.",
    });
  };

  return (
    <div className="flex flex-col gap-2">
      {stagedFiles.length > 0 && (
        <div className="flex flex-wrap gap-2 px-1">
          {stagedFiles.map((file, i) => (
            <div
              key={i}
              onClick={() => handlePreviewFile(file)}
              className="flex items-center gap-2 bg-muted/50 hover:bg-muted border border-border rounded-md px-2 py-1 text-xs animate-in zoom-in-95 duration-150 cursor-pointer transition-colors group/staged"
            >
              <Paperclip className="size-3 text-muted-foreground" />
              <span className="truncate max-w-[120px]">{file.name}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeStagedFile(i);
                }}
                className="text-muted-foreground hover:text-destructive transition-colors"
                disabled={isSubmitting || isUploading}
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="flex items-end gap-2">
        <ChatMarkdownEditor
          ref={editorRef}
          value={watch("content") ?? ""}
          onChange={(markdown) => setValue("content", markdown)}
          placeholder="Escribe un mensaje..."
          onSubmit={() => handleSubmit(onSubmit)()}
          className="flex-1 min-w-0"
          members={members}
          footer={
            <>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={onFileChange}
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="size-7"
                    size="sm"
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Paperclip className="size-4" />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center">
                  <DropdownMenuItem onClick={handleAttachClick}>
                    <Upload className="size-4" />
                    Adjuntar archivo
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleSoonToast}>
                    <HardDrive className="size-4" />
                    Subir de mi equipo
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" className="size-7" size="sm">
                    <SmilePlus className="size-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-fit p-0" align="end" side="top">
                  <EmojiPicker
                    onEmojiSelect={({ emoji }) => onEmojiSelect(emoji)}
                    onWheel={(e) => e.stopPropagation()}
                  >
                    <ScrollArea
                      className="h-[342px]"
                      onWheel={(e) => e.stopPropagation()}
                    >
                      <EmojiPickerSearch placeholder="Buscar emoji..." />
                      <EmojiPickerContent />
                      <EmojiPickerFooter />
                    </ScrollArea>
                  </EmojiPicker>
                </PopoverContent>
              </Popover>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting || isUploading}
                className="shrink-0 size-7"
              >
                {isSubmitting || isUploading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <SendHorizontal className="size-4" />
                )}
              </Button>
            </>
          }
        />
      </form>
      <FileSimplePreviewSheet
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        file={previewFile}
      />
    </div>
  );
};
