import React from "react";
import { ChevronDown, Circle, Loader2, X, XCircle } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Badge, Button, Progress } from "arxatec-ui";
import { IconType } from "@/modules/documents/features/view_documents/components/icon_type";
import { cn } from "@/utilities";
import { formatBytes } from "@/utilities/documents";
import { FILE_PROCESSING_UI_STATUS } from "@/types/documents";
import { ProcessingDetails, ProcessingStatusIcon } from "./components";
import { useFileTransferCard } from "./hooks";
import type { FileTransferCardProps } from "./types";
import { formatTransferSpeed } from "./utils";

const FileTransferCardInner: React.FC<FileTransferCardProps> = (props) => {
  const {
    entry,
    isUploading,
    isUploadFailed,
    isUploadCompleted,
    isDeleting,
    showDetails,
    toggleDetails,
    displayProcessingLabel,
    processingProgress,
    effectiveProcessingStatus,
    effectiveStages,
    effectiveError,
    lastUpdatedDate,
    hasDetails,
    persistedNotification,
    handleDismiss,
  } = useFileTransferCard(props);

  if (!entry) return null;

  return (
    <div className="w-full transition-all duration-200 hover:bg-accent/30 p-2">
      <div className="group flex items-start gap-2 ">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted/40 text-foreground">
          {isUploadFailed ? (
            <XCircle className="size-4 text-foreground" />
          ) : isUploading ? (
            <Loader2 className="size-4 animate-spin text-foreground" />
          ) : (
            <IconType
              mimeType={entry.mimeType}
              className="size-4 text-foreground"
            />
          )}
        </div>

        <div className="flex-1 space-y-2 w-full">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <h2 className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                {entry.fileName.slice(0, 20)}...
              </h2>

              <div className="flex flex-wrap items-center gap-x-1 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span>
                    {format(
                      lastUpdatedDate,
                      "dd 'de' MMMM 'del' yyyy 'a las' HH:mm",
                      {
                        locale: es,
                      }
                    )}
                  </span>
                </span>
                <Circle
                  className="size-1 text-muted-foreground"
                  fill="currentColor"
                />

                <span className="text-muted-foreground">
                  {formatBytes(entry.size)}
                </span>
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              className="size-6 shrink-0 opacity-100 transition-all duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
              onClick={handleDismiss}
              disabled={isDeleting}
              aria-label="Descartar actividad"
              type="button"
            >
              <X className="size-3 text-foreground" />
            </Button>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 mt-2  w-full">
        {isUploading && (
          <div className="bg-muted/40 rounded-md border border-border">
            <div className="flex items-start justify-between gap-2 ">
              <div className="min-w-0 flex-1">
                <div className="p-2">
                  <div className="h-6 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <Loader2 className="size-3 shrink-0 animate-spin text-foreground" />
                      <span className="truncate text-xs text-foreground">
                        Subiendo archivo
                      </span>
                    </div>
                    <span className="max-w-[50%] shrink-0 truncate text-xs text-muted-foreground">
                      {entry.uploadSpeed !== undefined && entry.uploadSpeed > 0
                        ? `Velocidad: ${formatTransferSpeed(entry.uploadSpeed)}`
                        : "Preparando transferencia"}
                    </span>
                  </div>
                  <div className=" flex items-center justify-between gap-2">
                    <Progress value={entry.uploadProgress} className="h-1" />
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {entry.uploadProgress}% proceso
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {isUploadFailed && (
          <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
            <div className="flex items-start gap-2">
              <XCircle className="mt-0.5 size-4 shrink-0 text-foreground" />

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-foreground">
                    No se pudo subir el archivo
                  </span>
                  <Badge variant="outline">Revisar</Badge>
                </div>

                <span className="text-xs leading-5 text-muted-foreground">
                  {entry.errorMessage ?? "La carga del archivo falló"}
                </span>
              </div>
            </div>
          </div>
        )}

        {isUploadCompleted && (
          <div className="bg-muted/40 rounded-md border border-border">
            <div className="flex items-start justify-between gap-2 ">
              <div className="min-w-0 flex-1">
                <div className="p-2 cursor-pointer" onClick={toggleDetails}>
                  <div className="h-6 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ProcessingStatusIcon
                        className="size-3 text-foreground"
                        status={
                          effectiveProcessingStatus ??
                          FILE_PROCESSING_UI_STATUS.UPLOADING
                        }
                      />
                      <span className="truncate text-xs text-foreground">
                        {displayProcessingLabel}
                      </span>
                    </div>
                    {hasDetails && (
                      <ChevronDown
                        className={cn(
                          "size-4 transition-transform duration-200 ease-out",
                          showDetails ? "rotate-180" : "rotate-0"
                        )}
                      />
                    )}
                  </div>
                  <div className=" flex items-center justify-between gap-2">
                    <Progress value={processingProgress} className="h-1" />
                    <span className="text-xs text-muted-foreground shrink-0">
                      {processingProgress}% proceso
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {hasDetails && (
              <div
                className={cn(
                  "grid overflow-hidden transition-all duration-200 ease-out",
                  showDetails
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                )}
              >
                <div className="overflow-hidden">
                  <div
                    className={cn(
                      "transition-all duration-200 ease-out",
                      showDetails ? "translate-y-0" : "-translate-y-1"
                    )}
                  >
                    <ProcessingDetails
                      stages={effectiveStages}
                      error={effectiveError}
                      description={persistedNotification?.description}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const FileTransferCard = React.memo(FileTransferCardInner);
