import { toast } from "sonner";
import { Loader2, CircleCheck, CircleX, TriangleAlert } from "lucide-react";
import { useEffect, useRef } from "react";
import { ScrollArea } from "arxatec-ui";

interface FileUploadStatus {
  id: string;
  name: string;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
  isWarning?: boolean;
  backendFileId?: string;
  flowStatus?: string;
  statusLabel?: string;
}

type ActionType = "upload" | "delete" | "restore" | "import" | "process";

interface Props {
  files: FileUploadStatus[];
  type?: "file" | "folder";
  action?: ActionType;
  debugLabel?: string;
}

const ACTION_TITLES: Record<ActionType, Record<"file" | "folder", string>> = {
  upload: { file: "Subiendo archivos", folder: "Subiendo carpeta" },
  import: { file: "Importando archivos", folder: "Importando carpeta" },
  restore: { file: "Restaurando archivos", folder: "Restaurando carpeta" },
  delete: { file: "Eliminando archivos", folder: "Eliminando carpeta" },
  process: { file: "Procesando documentos", folder: "Procesando carpeta" },
};

const ACTION_PAST: Record<ActionType, { done: string; error: string }> = {
  upload: { done: "subido", error: "subir" },
  import: { done: "importado", error: "importar" },
  restore: { done: "restaurado", error: "restaurar" },
  delete: { done: "eliminado", error: "eliminar" },
  process: { done: "procesado", error: "procesar" },
};

const ToastContent: React.FC<{
  files: FileUploadStatus[];
  type: "file" | "folder";
  action: ActionType;
}> = ({ files, type, action }) => {
  const title = ACTION_TITLES[action][type];

  return (
    <div className="w-[320px] sm:w-[420px] bg-card border border-border rounded-md p-4">
      <div className=" flex flex-col gap-3 w-full min-w-0">
        <div className="flex items-center justify-between">
          <h4 className=" text-sm font-medium text-foreground">{title}</h4>
          <span className="text-xs text-muted-foreground font-normal font-sans">
            {files.filter((f) => f.isSuccess || f.isError).length}/
            {files.length}
          </span>
        </div>
        <ScrollArea className="h-[240px] w-full">
          <div className="flex flex-col min-w-0 w-[320px] sm:w-[420px]">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center gap-2.5 p-2 rounded-md transition-colors bg-muted/30 w-full min-w-0 overflow-hidden"
              >
                {file.isPending && (
                  <div className="flex-shrink-0 w-4 h-4 flex items-center justify-center">
                    <Loader2 className="size-4 animate-spin text-status-foreground-loading" />
                  </div>
                )}
                {file.isSuccess && (
                  <div className="flex-shrink-0 w-4 h-4 flex items-center justify-center">
                    <CircleCheck className="size-4 text-status-foreground-success" />
                  </div>
                )}
                {file.isError && (
                  <div className="flex-shrink-0 w-4 h-4 flex items-center justify-center">
                    <CircleX className="size-4 text-status-foreground-error" />
                  </div>
                )}
                {!file.isError && file.isWarning && (
                  <div className="flex-shrink-0 w-4 h-4 flex items-center justify-center">
                    <TriangleAlert className="size-4 text-status-foreground-warning" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <span className="truncate block text-xs text-muted-foreground font-sans font-normal">
                    {file.name}
                  </span>
                  {file.statusLabel && (
                    <span className="truncate block text-[11px] text-muted-foreground/80 font-sans">
                      {file.statusLabel}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export const CustomToastLoad: React.FC<Props> = ({
  files,
  type = "file",
  action = "upload",
  debugLabel = "CustomToastLoad",
}) => {
  const toastIdRef = useRef<string | number | null>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastClosedSignatureRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current !== null) {
        clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
      }
      if (toastIdRef.current !== null) {
        toast.dismiss(toastIdRef.current);
        toastIdRef.current = null;
      }
    };
  }, [action, debugLabel, type]);

  useEffect(() => {
    const signature = files
      .map(
        (file) =>
          `${file.id}:${file.isPending ? "pending" : file.isError ? "error" : file.isWarning ? "warning" : file.isSuccess ? "success" : "idle"}:${file.flowStatus ?? "none"}`,
      )
      .join("|");

    if (files.length === 0) {
      lastClosedSignatureRef.current = null;
      if (closeTimeoutRef.current !== null) {
        clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
      }
      if (toastIdRef.current !== null) {
        toast.dismiss(toastIdRef.current);
        toastIdRef.current = null;
      }
      return;
    }

    const allFinished = files.every(
      (file) => file.isSuccess || file.isError || file.isWarning,
    );

    if (allFinished && lastClosedSignatureRef.current === signature) {
      return;
    }

    if (allFinished && toastIdRef.current === null) {
      lastClosedSignatureRef.current = signature;
      return;
    }

    if (toastIdRef.current === null) {
      toastIdRef.current = toast(
        <ToastContent files={files} type={type} action={action} />,
        {
          duration: Infinity,
        },
      );
    } else {
      toast.custom(
        () => <ToastContent files={files} type={type} action={action} />,
        {
          id: toastIdRef.current,
          duration: Infinity,
        },
      );
    }

    if (allFinished) {
      if (closeTimeoutRef.current !== null) return;

      closeTimeoutRef.current = setTimeout(() => {
        if (toastIdRef.current !== null) {
          toast.dismiss(toastIdRef.current);
          toastIdRef.current = null;
        }
        closeTimeoutRef.current = null;
        lastClosedSignatureRef.current = signature;

        const successCount = files.filter((f) => f.isSuccess).length;
        const errorCount = files.filter((f) => f.isError).length;
        const warningCount = files.filter((f) => f.isWarning).length;

        const itemName = type === "folder" ? "carpeta" : "archivo";
        const itemNamePlural = type === "folder" ? "carpetas" : "archivos";
        const { done: actionText, error: errorText } = ACTION_PAST[action];

        if (errorCount === 0 && warningCount === 0) {
          toast.success(
            `${successCount} ${
              successCount > 1 ? itemNamePlural : itemName
            } ${actionText}${successCount > 1 ? "s" : ""} correctamente`,
          );
        } else if (errorCount > 0 && successCount === 0 && warningCount === 0) {
          toast.error(
            `Error al ${errorText} ${
              files.length > 1 ? itemNamePlural : `el ${itemName}`
            }`,
          );
        } else if (warningCount > 0 && errorCount === 0) {
          toast.warning(
            `${successCount} ${
              successCount > 1 ? itemNamePlural : itemName
            } ${actionText}${successCount > 1 ? "s" : ""}, ${warningCount} con advertencias`,
          );
        } else {
          toast.warning(
            `${successCount} ${
              successCount > 1 ? itemNamePlural : itemName
            } ${actionText}${
              successCount > 1 ? "s" : ""
            }, ${warningCount} con advertencias, ${errorCount} con error${errorCount > 1 ? "es" : ""}`,
          );
        }
      }, 600);
    } else if (closeTimeoutRef.current !== null) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  }, [action, debugLabel, files, type]);

  return null;
};
