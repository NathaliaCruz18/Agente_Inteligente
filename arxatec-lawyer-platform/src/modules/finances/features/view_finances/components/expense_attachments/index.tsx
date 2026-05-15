import { useRef, useState } from "react";
import type { FinanceLinkedFile } from "@/types/finances";
import { Collapsible } from "../collapsible";
import { SavedExpenseFileCard, SectionHeader } from "./components";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadExpenseFile, deleteExpenseFile } from "../../services";
import { toast } from "sonner";
import { SelectDocumentsSheet } from "@/modules/documents/features/view_documents/components/select_documents_sheet";
import { isAxiosError } from "axios";

export type Props = {
  workspaceId: string | undefined;
  expenseId: string;
  existingFiles?: FinanceLinkedFile[];
  folder_id?: string | null;
  disabled?: boolean;
};

export const ExpenseAttachments = ({
  workspaceId,
  expenseId,
  existingFiles = [],
  folder_id,
  disabled,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [listOpen, setListOpen] = useState(true);
  const [openSelectDocument, setOpenSelectDocument] = useState(false);
  const queryClient = useQueryClient();

  const { mutate: uploadFile, isPending: isUploading } = useMutation({
    mutationFn: (file: File) =>
      uploadExpenseFile(workspaceId!, expenseId, file),
    onSuccess: () => {
      toast.success("Archivo subido");
      queryClient.invalidateQueries({
        queryKey: ["expense-detail", expenseId],
      });
      queryClient.invalidateQueries({ queryKey: ["finances-summary"] });
    },
    onError: (error: unknown) => {
      if (isAxiosError(error) && error.response) {
        const errorMessage =
          error.response.data?.message || "Error al subir el archivo.";
        const status = error.response.status;

        if (status === 403) {
          toast.warning(errorMessage, { duration: 5000 });
        } else {
          toast.error(errorMessage);
        }
      } else {
        const fallbackMessage =
          error instanceof Error
            ? error.message
            : "No se pudo conectar con el servidor.";

        toast.error(fallbackMessage);
      }
    },
  });

  const {
    mutateAsync: removeAttachmentAsync,
    isPending: isDeletingAttachment,
  } = useMutation({
    mutationFn: (fileId: string) =>
      deleteExpenseFile(workspaceId!, expenseId, fileId),
  });

  const handleRemoveAttachment = (fileId: string) => {
    if (!workspaceId) return;

    toast.promise(
      removeAttachmentAsync(fileId).then(() =>
        Promise.all([
          queryClient.invalidateQueries({
            queryKey: ["expense-detail", expenseId],
          }),
          queryClient.invalidateQueries({ queryKey: ["finances-summary"] }),
        ]),
      ),
      {
        loading: "Eliminando archivo...",
        success: "Archivo eliminado",
        error: "Error al eliminar el archivo",
      },
    );
  };

  const onChangeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList?.length) return;
    const files = Array.from(fileList);
    e.target.value = "";
    for (const file of files) {
      uploadFile(file);
    }
  };

  const openFilePicker = () => {
    if (disabled || isUploading) return;
    inputRef.current?.click();
  };

  const onUploadMyFiles = () => {
    if (!folder_id) {
      toast.error(
        "No hay carpeta de adjuntos para este gasto. Sube primero un archivo desde tu equipo.",
      );
      return;
    }
    setOpenSelectDocument(true);
  };

  const onImportFromDocumentsSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["expense-detail", expenseId] });
    queryClient.invalidateQueries({ queryKey: ["finances-summary"] });
  };

  const isBusy = isUploading || isDeletingAttachment;
  const hasItems = existingFiles.length > 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          onChange={onChangeFile}
          disabled={disabled || isUploading}
          multiple
          aria-label="Subir archivo"
        />
        <SectionHeader
          hasItems={hasItems || isUploading}
          listOpen={listOpen}
          isUploading={isUploading}
          onToggleList={() => setListOpen((v) => !v)}
          onAddClick={openFilePicker}
          onUploadMyFiles={onUploadMyFiles}
          disabled={disabled}
        />
      </div>

      {(hasItems || isUploading) && (
        <div className="pl-4">
          <div className="relative mt-1 pl-4 border-l-2 border-border/70">
            <Collapsible open={listOpen}>
              <div className="mt-1 space-y-1 grid md:grid-cols-3 gap-2">
                {existingFiles.map((file) => (
                  <SavedExpenseFileCard
                    key={file.id}
                    file={file}
                    onRemove={() => handleRemoveAttachment(file.id)}
                    disabled={isBusy || Boolean(disabled)}
                  />
                ))}
              </div>
            </Collapsible>
          </div>
        </div>
      )}

      {folder_id ? (
        <SelectDocumentsSheet
          open={openSelectDocument}
          onOpenChange={setOpenSelectDocument}
          targetFolderId={folder_id}
          onImportSuccess={onImportFromDocumentsSuccess}
        />
      ) : null}
    </div>
  );
};
