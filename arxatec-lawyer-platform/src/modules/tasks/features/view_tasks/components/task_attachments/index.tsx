import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Task, TaskAttachment } from "@/types";
import { useTasksParams } from "@/modules/tasks/hooks";
import { Collapsible } from "../collapsible";
import { AttachmentCard, SectionHeader } from "./components";
import { useRemoveFileMutation, useUploadFileMutation } from "./hooks";
import { SelectDocumentsSheet } from "@/modules/documents/features/view_documents/components/select_documents_sheet";

interface Props {
  task: Task;
  taskId: string;
  attachments?: TaskAttachment[];
  disabled?: boolean;
}

export const TaskAttachments = ({
  task,
  taskId,
  attachments: attachmentsProp,
  disabled = false,
}: Props) => {
  const { workspaceId } = useTasksParams();
  const queryClient = useQueryClient();
  const [openSelectDocument, setOpenSelectDocument] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [listOpen, setListOpen] = useState(true);
  const uploadMutation = useUploadFileMutation(workspaceId, taskId);
  const deleteMutation = useRemoveFileMutation(workspaceId, taskId);

  const onPickFile = () => inputRef.current?.click();
  const onChangeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    uploadMutation.mutate(f);
  };

  const onUploadMyFiles = () => {
    if (!task.folder_id) {
      toast.error(
        "No hay carpeta de adjuntos para esta tarea. Sube primero un archivo desde tu equipo.",
      );
      return;
    }
    setOpenSelectDocument(true);
  };

  const onImportFromDocumentsSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["task", taskId] });
    queryClient.invalidateQueries({ queryKey: ["columns"] });
  };

  const attachments: TaskAttachment[] = (
    attachmentsProp ??
    task.attachments ??
    []
  ).filter((a: TaskAttachment) => !a.archived);

  const canUpload = !uploadMutation.isPending && !disabled;
  const deletingId =
    deleteMutation.isPending && deleteMutation.variables != null
      ? (deleteMutation.variables as string)
      : null;
  const hasItems = attachments.length !== 0;

  return (
    <div className="px-4 mt-1">
      <div className="flex items-center justify-between gap-2">
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          onChange={onChangeFile}
          disabled={!canUpload}
          aria-label="Añadir archivo a la tarea"
        />
        <SectionHeader
          onUploadMyFiles={onUploadMyFiles}
          hasItems={hasItems}
          listOpen={listOpen}
          onToggleList={() => setListOpen((v) => !v)}
          onAddClick={onPickFile}
          disabled={!canUpload}
          uploading={uploadMutation.isPending}
        />
      </div>

      {hasItems && (
        <div className="pl-4">
          <div className="relative mt-1 pl-4 border-l-2 border-border/70">
            <Collapsible open={listOpen}>
              <div className="mt-1 space-y-1 grid md:grid-cols-3 gap-2">
                {attachments.map((a) => (
                  <AttachmentCard
                    key={a.id}
                    attachment={a}
                    onDelete={() => deleteMutation.mutate(a.id)}
                    canDelete={true}
                    isDeleting={deletingId === a.id}
                  />
                ))}
              </div>
            </Collapsible>
          </div>
        </div>
      )}

      {task.folder_id ? (
        <SelectDocumentsSheet
          open={openSelectDocument}
          onOpenChange={setOpenSelectDocument}
          targetFolderId={task.folder_id}
          onImportSuccess={onImportFromDocumentsSuccess}
        />
      ) : null}
    </div>
  );
};
