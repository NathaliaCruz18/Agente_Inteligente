import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "arxatec-ui";
import { HardDrive, PaperclipIcon, Upload } from "lucide-react";
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  SelectDocumentsSheet,
} from "@/modules/documents/features/view_documents/components/select_documents_sheet";
import { useImportQueue } from "@/modules/documents/features/view_documents/components/select_documents_sheet/hooks";
import { CustomToastLoad } from "@/modules/documents/features/view_documents/components/custom_toast_load";
import {
  ASSISTANT_IMPORT_SHEET_STATE_KEY,
  type AssistantChatLocationState,
} from "../../../../../../hooks/use_create_conversation";
import { useSendMessageAssistantContext } from "../../../../context/hooks";
import type { AssistantWorkspaceFileRef } from "../../../../context/types";

export const AttachmentButton: React.FC = () => {
  const {
    selectedFiles,
    setSelectedFiles,
    selectedWorkspaceFiles,
    prepareWorkspaceAttachments,
    setSelectedWorkspaceFiles,
  } = useSendMessageAssistantContext();
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [workspaceSheetOpen, setWorkspaceSheetOpen] = React.useState(false);
  const [importTargetFolderId, setImportTargetFolderId] = React.useState<
    string | null
  >(null);

  const importQueue = useImportQueue();

  const attachmentCount = selectedFiles.length + selectedWorkspaceFiles.length;

  const sheetStateProcessedRef = React.useRef(false);

  React.useEffect(() => {
    const state = location.state as AssistantChatLocationState | null;
    const folderId = state?.[ASSISTANT_IMPORT_SHEET_STATE_KEY];
    if (!folderId || sheetStateProcessedRef.current) return;

    sheetStateProcessedRef.current = true;
    setImportTargetFolderId(folderId);
    setWorkspaceSheetOpen(true);

    navigate(
      {
        pathname: location.pathname,
        search: location.search,
        hash: location.hash,
      },
      { replace: true, state: {} },
    );
  }, [
    location.pathname,
    location.search,
    location.hash,
    location.state,
    navigate,
  ]);

  React.useEffect(() => {
    sheetStateProcessedRef.current = false;
  }, [location.pathname]);

  React.useEffect(() => {
    if (importQueue.importingItems.length > 0) return;
    if (!workspaceSheetOpen) {
      setImportTargetFolderId(null);
    }
  }, [importQueue.importingItems.length, workspaceSheetOpen]);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;

    if (!files) return;

    const newFiles = Array.from(files);

    setSelectedFiles([...selectedFiles, ...newFiles]);
    event.target.value = "";
  };

  const handleOpenWorkspacePicker = async () => {
    try {
      const result = await prepareWorkspaceAttachments();

      if (!result.openSheetInPlace) {
        return;
      }

      setImportTargetFolderId(result.folderId);
      setWorkspaceSheetOpen(true);
    } catch (error) {
      console.error("[assistant] Error al preparar carpeta de importación", error);
      toast.error("No se pudo abrir el selector de archivos", {
        description:
          "Comprueba tu conexión o inténtalo de nuevo en unos instantes.",
      });
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleChange}
      />
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                className="w-fit size-8"
                variant={attachmentCount > 0 ? "default" : "secondary"}
                type="button"
              >
                <PaperclipIcon className="size-4" />
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent className="max-w-[350px] w-full" side="bottom">
            Adjuntar archivo(s)
          </TooltipContent>
        </Tooltip>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={handleClick}>
            <Upload className="size-4" />
            Subir de mi equipo
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleOpenWorkspacePicker}>
            <HardDrive className="size-4" />
            Subir de mis archivos
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {importQueue.importingItems.length > 0 && (
        <CustomToastLoad action="import" files={importQueue.importingItems} />
      )}
      {importTargetFolderId ? (
        <SelectDocumentsSheet
          importQueue={importQueue}
          open={workspaceSheetOpen}
          onOpenChange={(open) => {
            setWorkspaceSheetOpen(open);
            if (!open && importQueue.importingItems.length === 0) {
              setImportTargetFolderId(null);
            }
          }}
          targetFolderId={importTargetFolderId}
          onImportSuccess={(imported) => {
            setSelectedWorkspaceFiles((prev: AssistantWorkspaceFileRef[]) => {
              const next = [...prev];
              const seen = new Set(prev.map((p: AssistantWorkspaceFileRef) => p.id));
              for (const row of imported) {
                if (!seen.has(row.id)) {
                  seen.add(row.id);
                  next.push({ id: row.id, name: row.name });
                }
              }
              return next;
            });
          }}
        />
      ) : null}
    </>
  );
};
