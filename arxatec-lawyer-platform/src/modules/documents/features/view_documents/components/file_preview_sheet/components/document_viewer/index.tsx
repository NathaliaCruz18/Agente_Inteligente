import { RichTextEditor, type RichTextEditorRef } from "arxatec-ui";
import { forwardRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getDocumentBlocks, saveDocumentBlocks } from "../../../../services";
import { useDocumentsParams } from "../../../../../../hooks/use_documents_params";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { JSONContent } from "@tiptap/core";
import type { DocumentSchema } from "@/types/documents";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Button,
} from "arxatec-ui";
import { useState } from "react";
import { generatePdf, generateWord } from "../../../../services";
import { DocumentAiModal } from "@/modules/assistant/features/editor_ai/components/DocumentAiModal";
import { useEditorAi } from "@/modules/assistant/features/editor_ai/hooks/useEditorAi";
import { MODULE } from "@/types/documents";

interface Props {
  fileId: string;
  fileName?: string;
  onClose?: () => void;
}

export const DocumentViewer = forwardRef<RichTextEditorRef, Props>(
  ({ fileId, fileName }, ref) => {
    const { workspaceId } = useDocumentsParams();
    const queryClient = useQueryClient();

    const { data: blocks, isPending: isBlocksPending } = useQuery({
      queryKey: ["document-blocks", fileId],
      queryFn: () => getDocumentBlocks(workspaceId!, fileId),
      enabled: !!fileId && !!workspaceId,
    });

    const { mutateAsync: saveBlocks } = useMutation({
      mutationFn: (schema: JSONContent) =>
        saveDocumentBlocks(workspaceId!, fileId, schema as DocumentSchema),
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["document-blocks", fileId],
        });
      },
    });

    const {
      isDocumentAiModalOpen,
      setIsDocumentAiModalOpen,
      handleDocumentAiCommand,
    } = useEditorAi(
      ref && "current" in ref ? ref.current?.editor || null : null,
      workspaceId || undefined,
    );

    const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
    const [exportType, setExportType] = useState<"pdf" | "word">("pdf");
    const [exportName, setExportName] = useState(fileName || "");

    const handleExport = (type: "pdf" | "word") => {
      setExportType(type);
      setExportName(fileName || "");
      setIsExportDialogOpen(true);
    };

    const confirmExport = async () => {
      if (!workspaceId || !ref || !("current" in ref) || !ref.current?.editor)
        return;

      const html = ref.current.editor.getHTML();
      const toastId = toast.loading(`Generando ${exportType.toUpperCase()}...`);

      try {
        if (exportType === "pdf") {
          await generatePdf(workspaceId, html, exportName, MODULE.UNIT);
        } else {
          await generateWord(workspaceId, html, exportName, MODULE.UNIT);
        }

        queryClient.invalidateQueries({ queryKey: ["documents"] });
        toast.success(`${exportType.toUpperCase()} generado con éxito`, {
          id: toastId,
        });
        setIsExportDialogOpen(false);
      } catch (error) {
        toast.error(`Error al generar ${exportType.toUpperCase()}`, {
          id: toastId,
        });
        console.error(error);
      }
    };

    if (isBlocksPending) {
      return (
        <div className="flex h-full w-full items-center justify-center">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      );
    }

    return (
      <div className="flex-1 h-full overflow-hidden">
        <RichTextEditor
          key={fileId}
          ref={ref}
          fileId={fileId}
          initialContent={blocks?.schema as unknown as JSONContent}
          onSave={async (schema) => {
            await saveBlocks(schema);
            toast.success("Documento guardado con éxito");
          }}
          documentName={fileName}
          className="h-full"
          onExportPdf={() => handleExport("pdf")}
          onExportWord={() => handleExport("word")}
          onOpenChatbot={() => setIsDocumentAiModalOpen(true)}
        />

        <DocumentAiModal
          editor={ref && "current" in ref ? ref.current?.editor || null : null}
          workspaceId={workspaceId!}
          isOpen={isDocumentAiModalOpen}
          onClose={() => setIsDocumentAiModalOpen(false)}
          onCommand={handleDocumentAiCommand}
        />

        <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                Exportar Documento ({exportType.toUpperCase()})
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <Label className="mb-2 block">Nombre del archivo</Label>
              <Input
                value={exportName}
                onChange={(e) => setExportName(e.target.value)}
                placeholder="Nombre del archivo..."
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && confirmExport()}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setIsExportDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button onClick={confirmExport}>Exportar y Guardar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  },
);

DocumentViewer.displayName = "DocumentViewer";
