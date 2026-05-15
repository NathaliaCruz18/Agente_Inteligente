import { Button, FileDropZone, Progress } from "arxatec-ui";
import { FileIcon, HardDriveUpload, X } from "lucide-react";
import { FileSimplePreviewSheet } from "@/modules/documents/features/view_documents/components/file_simple_preview_sheet";
import { useCallback, useState } from "react";
import type { DraftCaseAttachmentRow } from "../../types";
import { cn } from "@/utilities";
import { CASE_DOCUMENT_UPLOAD_MAX_BYTES } from "@/types/file_mime";
import { CASE_DOCUMENT_UPLOAD_ACCEPT_LIST } from "@/utilities/file_mime";

interface CaseFileUploaderProps {
  items: DraftCaseAttachmentRow[];
  onAddFiles: (files: File[]) => void;
  onRemove: (clientId: string) => void;
  locked?: boolean;
}

const EMPTY_FILE_LIST: File[] = [];

export function CaseFileUploader({
  items,
  onAddFiles,
  onRemove,
  locked = false,
}: CaseFileUploaderProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);

  const handleDropzoneFilesChange = useCallback(
    (incoming: File[]) => {
      if (!locked && incoming.length > 0) {
        onAddFiles(incoming);
      }
    },
    [locked, onAddFiles]
  );

  return (
    <div
      className={cn(
        "isolate min-w-0 w-full max-w-full overflow-hidden",
        locked && "pointer-events-none opacity-70"
      )}
    >
      <FileDropZone
        files={EMPTY_FILE_LIST}
        onFilesChange={handleDropzoneFilesChange}
        acceptedTypes={[...CASE_DOCUMENT_UPLOAD_ACCEPT_LIST]}
        maxFiles={20}
        maxFileSize={CASE_DOCUMENT_UPLOAD_MAX_BYTES}
        multiple
        className="bg-muted dark:bg-input/30 border-muted-foreground/25"
      >
        <HardDriveUpload className="mx-auto size-10 text-muted-foreground mb-4" />
        <span className="mt-2 block text-sm font-medium">
          Haz clic para seleccionar o arrastra documentos aquí
        </span>
        <span className="mt-1 block text-xs text-muted-foreground">
          PDF, DOC, DOCX, PNG, JPG, WebP · máx. 10 MB · se suben al crear el
          expediente
        </span>
      </FileDropZone>

      {items.length > 0 && (
        <div className="mt-2 min-h-px w-full min-w-0 max-w-full pb-px grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
          {items.map((row) => (
            <div
              key={row.clientId}
              role="presentation"
              className="flex flex-col gap-2 rounded-md border bg-muted p-1.5 cursor-pointer"
              title={row.file.name}
              onClick={() => {
                setPreviewFile(row.file);
                setPreviewOpen(true);
              }}
            >
              <div className="flex min-w-0 items-center gap-1.5">
                <FileIcon className=" size-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate text-left text-sm font-medium">
                  {row.file.name}
                </span>
                {!locked ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-6 hover:bg-muted! shrink-0"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(row.clientId);
                    }}
                    aria-label={`Quitar ${row.file.name}`}
                  >
                    <X className="size-3" />
                  </Button>
                ) : null}
              </div>
              {row.status === "uploading" && (
                <Progress value={row.progress} className="h-1" />
              )}
              {row.status === "error" && row.error ? (
                <span className="text-xs text-rose-500 font-medium truncate">
                  {row.error}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      )}

      <FileSimplePreviewSheet
        open={previewOpen}
        onOpenChange={(open) => {
          setPreviewOpen(open);
          if (!open) setPreviewFile(null);
        }}
        file={previewFile}
      />
    </div>
  );
}
