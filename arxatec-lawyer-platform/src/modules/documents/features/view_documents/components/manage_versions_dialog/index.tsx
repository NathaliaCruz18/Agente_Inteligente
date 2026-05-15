import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  Separator,
  ScrollArea,
} from "arxatec-ui";
import { useFileVersions, useUploadQueue, useFilePicker } from "../../hooks";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Download, Trash2, Upload, AlertCircle, FileText } from "lucide-react";
import { formatBytes } from "@/utilities";
import { getFileVersionURL } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { VIEW } from "../../types";
import { toast } from "sonner";
import { UploadFilesToast } from "../upload_files_toast";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
  fileId: string;
  fileName: string;
}

export const ManageVersionsDialog: React.FC<Props> = ({
  open,
  setOpen,
  fileId,
  fileName,
}) => {
  const { workspaceId, folderId, module } = useDocumentsParams();
  const { versions, isLoading, deleteVersion } = useFileVersions(fileId);
  const { uploadFiles, uploadingFiles } = useUploadQueue();

  const { openFilePicker } = useFilePicker({
    multiple: false,
    onFilesSelected: (files) => {
      // Logic to replace: we use undefined for existingFilesData and pass fileId as forceReplaceFileId
      uploadFiles(
        files,
        module || VIEW.UNIT,
        folderId || undefined,
        undefined,
        fileId,
      );
    },
  });

  const handleDownload = async (assetId: string) => {
    const url = await getFileVersionURL(workspaceId!, assetId);
    if (url) {
      window.open(url, "_blank");
    } else {
      toast.error("No se pudo obtener la URL de descarga");
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-125">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Administrar versiones
            </DialogTitle>
            <DialogDescription>
              Historial de versiones para: {fileName}
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-4">
            <Button
              onClick={openFilePicker}
              variant="outline"
              className="w-full gap-2 border-dashed border-2 h-12 hover:border-primary hover:bg-primary/5"
            >
              <Upload className="size-4" />
              Subir nueva versión
            </Button>

            <div className="bg-muted/30 rounded-md border p-3 flex items-start gap-3">
              <AlertCircle className="size-5 text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Es posible que las versiones anteriores se borren después de 30
                días o una vez que hayan cumplido con el límite de versiones
                (100).
              </p>
            </div>

            <ScrollArea className="h-75 pr-4">
              <div className="space-y-4">
                {isLoading ? (
                  <div className="text-center py-10 text-muted-foreground text-sm">
                    Cargando versiones...
                  </div>
                ) : versions?.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground text-sm">
                    No hay versiones anteriores
                  </div>
                ) : (
                  versions?.map((version, index) => (
                    <div key={version.id} className="group relative">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="size-8 rounded bg-primary/10 flex items-center justify-center shrink-0">
                            <FileText className="size-4 text-primary" />
                          </div>
                          <div className="overflow-hidden">
                            <p className="text-sm font-medium truncate flex items-center gap-2">
                              {index === 0
                                ? "Versión actual"
                                : `Versión ${versions.length - index}`}
                              {index === 0 && (
                                <span className="size-1.5 rounded-full bg-foreground" />
                              )}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {format(
                                new Date(version.created_at),
                                "dd MMM yyyy, HH:mm",
                                { locale: es },
                              )}{" "}
                              • {formatBytes(version.size || 0)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="size-8"
                            onClick={() => handleDownload(version.id)}
                            title="Descargar"
                          >
                            <Download className="size-4" />
                          </Button>
                          {index !== 0 && (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-8 text-destructive hover:text-destructive hover:bg-destructive/10!"
                              onClick={() => deleteVersion(version.id)}
                              title="Eliminar"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                      {index < versions.length - 1 && (
                        <Separator className="mt-4" />
                      )}
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>

      {uploadingFiles.length > 0 && (
        <UploadFilesToast localIds={uploadingFiles.map((f) => f.id)} />
      )}
    </>
  );
};
