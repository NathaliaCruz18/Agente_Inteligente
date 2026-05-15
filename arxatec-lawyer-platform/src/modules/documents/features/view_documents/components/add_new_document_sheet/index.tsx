import { RichTextEditor, type RichTextEditorRef } from "arxatec-ui";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  Button,
  Input,
  Label,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "arxatec-ui";
import { useRef, useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createDocument,
  saveDocumentBlocks,
  generatePdf,
  generateWord,
} from "../../services";
import { useDocumentsParams } from "../../../../hooks/use_documents_params";
import { toast } from "sonner";
import type { JSONContent } from "@tiptap/core";
import type { DocumentSchema } from "@/types/documents";
import { DocumentAiModal } from "@/modules/assistant/features/editor_ai/components/DocumentAiModal";
import { useEditorAi } from "@/modules/assistant/features/editor_ai/hooks/useEditorAi";
import { MODULE } from "@/types/documents";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const AddNewDocumentSheet: React.FC<Props> = ({ open, setOpen }) => {
  const { workspaceId, folderId, module } = useDocumentsParams();
  const queryClient = useQueryClient();
  const editorRef = useRef<RichTextEditorRef>(null);

  const [documentName, setDocumentName] = useState("");
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [isNamingModalOpen, setIsNamingModalOpen] = useState(false);
  const [createdFileId, setCreatedFileId] = useState<string | null>(null);

  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [exportType, setExportType] = useState<"pdf" | "word">("pdf");
  const [exportName, setExportName] = useState("");

  const {
    isDocumentAiModalOpen,
    setIsDocumentAiModalOpen,
    handleDocumentAiCommand,
  } = useEditorAi(editorRef.current?.editor || null, workspaceId || undefined);

  useEffect(() => {
    if (open) {
      setDocumentName("");
      setCreatedFileId(null);
    }
  }, [open]);

  const { mutateAsync: createFile } = useMutation({
    mutationFn: (name: string) => {
      const validFolderId =
        folderId && folderId.length === 36 ? folderId : undefined;
      return createDocument(workspaceId!, name, module!, validFolderId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
    },
  });

  const { mutateAsync: saveBlocks } = useMutation({
    mutationFn: ({ fileId, schema }: { fileId: string; schema: JSONContent }) =>
      saveDocumentBlocks(workspaceId!, fileId, schema as DocumentSchema),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      queryClient.invalidateQueries({ queryKey: ["document-blocks"] });
    },
  });

  const handleSave = async (schema: JSONContent) => {
    if (!documentName.trim()) {
      setIsNamingModalOpen(true);
      return;
    }

    try {
      let currentId = createdFileId;

      if (!currentId) {
        const newFile = await createFile(documentName);
        currentId = newFile.id;
        setCreatedFileId(currentId);
      }

      await saveBlocks({ fileId: currentId, schema });
      setIsNamingModalOpen(false); // Cerrar modal al guardar con éxito
      toast.success("Documento guardado con éxito");
      setOpen(false);
    } catch (error) {
      console.error("Error en handleSave:", error);
      toast.error("Error al guardar el documento");
      throw error;
    }
  };

  const onConfirmSave = () => {
    if (editorRef.current) {
      handleSave(editorRef.current.editor!.getJSON());
    }
  };

  const handleClose = () => {
    const isDirty = editorRef.current?.isDirty;
    if (isDirty) {
      setShowExitConfirm(true);
    } else {
      setOpen(false);
    }
  };

  const handleExport = (type: "pdf" | "word") => {
    setExportType(type);
    setExportName(documentName || "Nuevo Documento");
    setIsExportDialogOpen(true);
  };

  const confirmExport = async () => {
    if (!workspaceId || !editorRef.current?.editor) return;

    const html = editorRef.current.editor.getHTML();
    const toastId = toast.loading(`Generando ${exportType.toUpperCase()}...`);

    try {
      if (exportType === "pdf") {
        await generatePdf(workspaceId, html, exportName, module || MODULE.UNIT);
      } else {
        await generateWord(
          workspaceId,
          html,
          exportName,
          module || MODULE.UNIT
        );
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

  return (
    <>
      <Sheet open={open} onOpenChange={handleClose}>
        <SheetContent
          side="right"
          className="max-w-[95%]! w-full gap-0! flex flex-col sm:max-w-screen-xl"
        >
          <SheetHeader>
            <SheetTitle>Nuevo documento</SheetTitle>
            <SheetDescription className="sr-only">
              Redacta tu documento legal. Se te pedirá un nombre al guardar.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-hidden">
            <RichTextEditor
              ref={editorRef}
              onSave={handleSave}
              documentName={documentName}
              className="h-full"
              onExportPdf={() => handleExport("pdf")}
              onExportWord={() => handleExport("word")}
              onOpenChatbot={() => setIsDocumentAiModalOpen(true)}
            />
          </div>

          <DocumentAiModal
            editor={editorRef.current?.editor || null}
            workspaceId={workspaceId!}
            isOpen={isDocumentAiModalOpen}
            onClose={() => setIsDocumentAiModalOpen(false)}
            onCommand={handleDocumentAiCommand}
          />
        </SheetContent>
      </Sheet>

      <Dialog open={showExitConfirm} onOpenChange={setShowExitConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Está seguro de que desea salir?</DialogTitle>
            <DialogDescription>
              Tiene cambios sin guardar. Si sale ahora, se perderán.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExitConfirm(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setShowExitConfirm(false);
                setOpen(false);
                setIsNamingModalOpen(false);
              }}
            >
              Salir sin guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isNamingModalOpen} onOpenChange={setIsNamingModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Guardar Documento</DialogTitle>
            <DialogDescription>
              Ingresa un nombre para identificar tu documento.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nombre del documento</Label>
              <Input
                id="name"
                placeholder="Ej. Contrato de Arrendamiento"
                value={documentName}
                onChange={(e) => setDocumentName(e.target.value)}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter" && documentName.trim()) {
                    onConfirmSave();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsNamingModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button disabled={!documentName.trim()} onClick={onConfirmSave}>
              Guardar y Finalizar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
    </>
  );
};
