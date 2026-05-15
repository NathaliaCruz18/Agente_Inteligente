import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  TableCell,
  TableRow,
} from "arxatec-ui";
import { FileType } from "@/types";
import { cn } from "@/utilities";
import { IconType } from "../../../../components";
import { Download, Ellipsis, ExternalLink, Eye } from "lucide-react";
import { useSelection } from "../../hooks";
import { useViewFilesContext } from "../../context";
import {
  downloadGoogleDriveFile,
  fetchGoogleDrivePreviewFile,
  getGoogleDrivePreviewUrl,
} from "../../services";
import type { GoogleDriveItem } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { toast } from "sonner";
import { useState } from "react";
import { FileSimplePreviewSheet } from "@/modules/documents/features/view_documents/components/file_simple_preview_sheet";

interface Props {
  file: GoogleDriveItem;
}

export const FileRow: React.FC<Props> = ({ file }) => {
  const { workspaceId } = useDocumentsParams();
  const { googleAccountId } = useViewFilesContext();
  const { selectedItems, toggleSelect, toggleSelectVarious } = useSelection();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);

  const selectedFile = selectedItems.some(
    (item: { id: string; type: FileType }) =>
      item.id === file.id && item.type === FileType.FILE
  );
  const foregroundColor = selectedFile && "text-selector-foreground";
  const containerColor =
    selectedFile &&
    "bg-selector-background text-selector-foreground hover:bg-selector-background";

  const handleClick = (e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      toggleSelectVarious(file.id, FileType.FILE);
    } else {
      toggleSelect(file.id, FileType.FILE);
    }
  };

  const handlePreviewInSheet = () => {
    // Si el fetch falla, el toast muestra error y el sheet no se abre (sin placeholder engañoso).
    const promise = fetchGoogleDrivePreviewFile(
      workspaceId!,
      file.id,
      file.name,
      googleAccountId,
      file.mimeType
    ).then((f) => {
      setPreviewFile(f);
      setPreviewOpen(true);
    });

    toast.promise(promise, {
      loading: "Cargando vista previa...",
      success: "Vista previa lista",
      error: "No se pudo cargar la vista previa",
    });
  };

  const handleOpenInGoogleDrive = () => {
    const promise = getGoogleDrivePreviewUrl(
      workspaceId!,
      file.id,
      googleAccountId
    ).then((preview) => {
      if (!preview.url) throw new Error("URL no disponible");
      window.open(preview.url, "_blank");
    });

    toast.promise(promise, {
      loading: "Obteniendo enlace...",
      success: "Abriendo en Google Drive",
      error: "No se pudo abrir en Google Drive",
    });
  };

  const handleDownloadFile = () => {
    toast.promise(
      downloadGoogleDriveFile(workspaceId!, file.id, file.name, googleAccountId),
      {
        loading: "Descargando archivo...",
        success: "Archivo descargado correctamente",
        error: "Error al descargar el archivo",
      }
    );
  };

  return (
    <>
      <TableRow
        className={cn("hover:transparent border-b!", containerColor)}
        data-selectable-id={file.id}
        data-selectable-type={FileType.FILE}
        onDoubleClick={handlePreviewInSheet}
        onClick={handleClick}
      >
        <TableCell className={cn("font-medium max-w-37.5", foregroundColor)}>
          <span className="flex items-center gap-2 overflow-hidden">
            <span className="shrink-0">
              <IconType mimeType={file.mimeType} />
            </span>
            <p className="text-ellipsis truncate whitespace-nowrap overflow-hidden">
              {file.name}
            </p>
          </span>
        </TableCell>
        <TableCell className="w-12.5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="mx-auto flex size-7"
                variant="secondary"
                size="icon"
              >
                <Ellipsis className={cn("size-4", foregroundColor)} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="gap-2"
                onClick={handlePreviewInSheet}
              >
                <Eye className="size-4" />
                Vista previa
              </DropdownMenuItem>
              <DropdownMenuItem
                className="gap-2"
                onClick={handleOpenInGoogleDrive}
              >
                <ExternalLink className="size-4" />
                Abrir en Google Drive
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2" onClick={handleDownloadFile}>
                <Download className="size-4" />
                Descargar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      </TableRow>
      <FileSimplePreviewSheet
        open={previewOpen}
        onOpenChange={(open) => {
          setPreviewOpen(open);
          if (!open) setPreviewFile(null);
        }}
        file={previewFile}
      />
    </>
  );
};
