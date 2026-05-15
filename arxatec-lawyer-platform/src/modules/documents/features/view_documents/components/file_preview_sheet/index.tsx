import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Skeleton,
  StatusMessage,
  Tabs,
  TabsList,
  TabsTrigger,
} from "arxatec-ui";
import { useQuery } from "@tanstack/react-query";
import { getFile } from "../../services";
import {
  RenderViewer,
  TranscriptionViewer,
  TemplateViewer,
  EditViewer,
} from "./components";
import { ClipboardCopy, FileText, FileX, Pencil, Text } from "lucide-react";
import { FilePreviewAssistantProvider } from "./context";
import type { DocumentFile } from "@/types";
import { ARXATEC_DOC_MIME_TYPE } from "@/types/documents";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/utilities";
import type { RichTextEditorRef } from "arxatec-ui";
import { toast } from "sonner";
import {
  FILE_PREVIEW_SHEET_VIEW_MODE,
  type FilePreviewSheetViewMode,
} from "./types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id: string;
}

interface ContentProps {
  id: string;
  data?: DocumentFile;
  isPending: boolean;
  isError: boolean;
  editorRef?: React.RefObject<RichTextEditorRef | null>;
  onClose?: () => void;
}

const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/** Plantilla / Editar solo aplica a vista previa tipo PDF o Word (docx). */
function isPdfOrDocxFile(file: DocumentFile): boolean {
  const mime = file.mime_type.toLowerCase();
  if (mime === "application/pdf" || mime === DOCX_MIME) return true;
  const name = file.name.toLowerCase();
  return name.endsWith(".pdf") || name.endsWith(".docx");
}

const FilePreviewSheetContent: React.FC<ContentProps> = ({
  id,
  data,
  isPending,
  isError,
  editorRef,
  onClose,
}) => {
  const { ORIGINAL, TRANSCRIPTION, TEMPLATE, EDIT } =
    FILE_PREVIEW_SHEET_VIEW_MODE;

  const [viewMode, setViewMode] = useState<FilePreviewSheetViewMode>(ORIGINAL);

  // Reset to original view when opening a different file OR when sheet closes/opens
  useEffect(() => {
    setViewMode(ORIGINAL);
  }, [id]);

  const showViewer = data && !isPending && !isError;

  // Check if this is a native Tiptap document
  const isNativeDocument = data?.mime_type === ARXATEC_DOC_MIME_TYPE;
  const showPdfDocxExtraTabs = !!data && isPdfOrDocxFile(data);

  return (
    <SheetContent className="sm:max-w-[95vw] w-full p-0 flex flex-col gap-0 overflow-hidden">
      <SheetHeader className="px-6  flex flex-row items-center justify-between space-y-0 border-b bg-background relative z-10">
        <SheetTitle className="line-clamp-1 flex-1 mr-4">
          {data?.name || "Vista previa del archivo"}
        </SheetTitle>
        <SheetDescription className="sr-only">
          Aquí podrás ver la vista previa del archivo seleccionado.
        </SheetDescription>
        {/* Only show ButtonGroup for non-native documents */}
      </SheetHeader>
      {!isNativeDocument && (
        <div className="p-1 flex items-center justify-center border-b bg-background">
          <div className="flex items-center gap-4 mr-8">
            <Tabs>
              <TabsList className="bg-accent">
                <TabsTrigger
                  className={cn(viewMode === ORIGINAL && "bg-background")}
                  value={ORIGINAL}
                  onClick={() => setViewMode(ORIGINAL)}
                >
                  <FileText className="size-4" />
                  Documento
                </TabsTrigger>
                <TabsTrigger
                  className={cn(viewMode === TRANSCRIPTION && "bg-background")}
                  value={TRANSCRIPTION}
                  onClick={() => setViewMode(TRANSCRIPTION)}
                >
                  <Text className="size-4" />
                  Transcripción
                </TabsTrigger>
                {showPdfDocxExtraTabs ? (
                  <>
                    <TabsTrigger
                      className={cn(viewMode === TEMPLATE && "bg-background")}
                      value={TEMPLATE}
                      onClick={() => setViewMode(TEMPLATE)}
                    >
                      <ClipboardCopy className="size-4" />
                      Plantilla
                    </TabsTrigger>
                    <TabsTrigger
                      className={cn(viewMode === EDIT && "bg-background")}
                      value={EDIT}
                      onClick={() => setViewMode(EDIT)}
                    >
                      <Pencil className="size-4" />
                      Editar
                    </TabsTrigger>
                  </>
                ) : null}
              </TabsList>
            </Tabs>
          </div>
        </div>
      )}

      {isPending && (
        <div className="p-4">
          <Skeleton className="flex-1 h-48 w-full rounded-md" />
        </div>
      )}

      {isError && (
        <div className="p-4">
          <StatusMessage
            title="Sucedio un error inesperado"
            description="Vuelve a intentarlo dentro de unos minutos, si el error persiste, contacta con soporte."
            icon={FileX}
          />
        </div>
      )}

      <div className="flex-1 relative min-h-0 bg-background">
        {showViewer && (
          <>
            <div
              className={cn(
                "absolute inset-0 overflow-hidden min-w-0 transition-opacity duration-150",
                viewMode === ORIGINAL
                  ? "opacity-100 z-10"
                  : "opacity-0 pointer-events-none z-0"
              )}
            >
              <RenderViewer
                data={data}
                id={id}
                editorRef={editorRef}
                onClose={onClose}
              />
            </div>
            <div
              className={cn(
                "absolute inset-0 overflow-hidden min-w-0 transition-opacity duration-150",
                viewMode === TRANSCRIPTION
                  ? "opacity-100 z-10"
                  : "opacity-0 pointer-events-none z-0"
              )}
            >
              <TranscriptionViewer
                fileId={id}
                enabled={viewMode === TRANSCRIPTION}
              />
            </div>
            <div
              className={cn(
                "absolute inset-0 overflow-auto min-w-0 transition-opacity duration-150",
                viewMode === TEMPLATE
                  ? "opacity-100 z-10"
                  : "opacity-0 pointer-events-none z-0"
              )}
            >
              <TemplateViewer />
            </div>
            <div
              className={cn(
                "absolute inset-0 overflow-auto min-w-0 transition-opacity duration-150",
                viewMode === EDIT
                  ? "opacity-100 z-10"
                  : "opacity-0 pointer-events-none z-0"
              )}
            >
              <EditViewer />
            </div>
          </>
        )}
      </div>
    </SheetContent>
  );
};

export const FilePreviewSheet: React.FC<Props> = ({
  open,
  onOpenChange,
  id,
}) => {
  const { workspaceId } = useDocumentsParams();
  const editorRef = useRef<RichTextEditorRef>(null);

  const { data, isPending, isError } = useQuery({
    queryKey: ["file-data", id],
    queryFn: async () => getFile(workspaceId!, id),
    enabled: open && !!id,
  });

  const handleOpenChange = async (val: boolean) => {
    if (!val) {
      if (editorRef.current?.isDirty) {
        toast.promise(editorRef.current.save(), {
          loading: "Guardando cambios...",
          success: "Cambios guardados automáticamente",
          error: "Error al guardar cambios automáticamente",
        });
      }
    }
    onOpenChange(val);
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <FilePreviewAssistantProvider open={open} fileId={id}>
        <FilePreviewSheetContent
          id={id}
          data={data}
          isPending={isPending}
          isError={isError}
          editorRef={editorRef}
          onClose={() => handleOpenChange(false)}
        />
      </FilePreviewAssistantProvider>
    </Sheet>
  );
};
