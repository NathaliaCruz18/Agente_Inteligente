import {
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  TableCell,
  TableRow,
} from "arxatec-ui";
import { FileType, type DocumentFile } from "@/types";
import { cn, formatBytes } from "@/utilities";
import {
  ChangeNameDialog,
  FilePreviewSheet,
  IconType,
  MoveTrashDialog,
  ManageVersionsDialog,
} from "../../../../components";
import { format } from "date-fns-tz/format";
import { es } from "date-fns/locale";
import {
  Download,
  Ellipsis,
  History,
  Info,
  PenLine,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { getFileURL } from "../../../../services";
import { useQuery } from "@tanstack/react-query";
import { useSelection } from "../../hooks";
import { toast } from "sonner";
import { handleDownload } from "../../../../utilities";
import { useDocumentsParams } from "@/modules/documents/hooks";

interface Props {
  file: DocumentFile;
}

export const FileRow: React.FC<Props> = ({ file }) => {
  const { workspaceId } = useDocumentsParams();
  const { refetch } = useQuery({
    queryKey: ["file-data", file.id],
    queryFn: async () => getFileURL(workspaceId!, file.id),
    enabled: false,
  });
  const { selectedItems, toggleSelect, toggleSelectVarious, openInfo } =
    useSelection();
  const [openChangeName, setOpenChangeName] = useState(false);
  const [openMoveTrash, setOpenMoveTrash] = useState(false);
  const [previewFileId, setPreviewFileId] = useState<string | null>(null);
  const [openPreview, setOpenPreview] = useState(false);
  const [openManageVersions, setOpenManageVersions] = useState(false);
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
    openInfo(FileType.FILE, file.id);
  };

  const handleDoubleClick = () => {
    setPreviewFileId(file.id);
    setOpenPreview(true);
  };

  const handleDownloadFile = async () => {
    try {
      const { data: url } = await refetch();
      if (!url) return;
      handleDownload(url);
    } catch (error) {
      console.error(error);
      toast.error("Error al descargar el archivo");
    }
  };

  const handleViewInfo = (e: React.MouseEvent) => {
    e.stopPropagation();
    openInfo(FileType.FILE, file.id, true);
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <TableRow
          className={cn("hover:transparent border-b!", containerColor)}
          data-selectable-id={file.id}
          data-selectable-type={FileType.FILE}
          onDoubleClick={handleDoubleClick}
          onClick={handleClick}
        >
          <TableCell className={cn("font-medium max-w-37.5", foregroundColor)}>
            <span className="flex items-center gap-2 overflow-hidden">
              <span className="shrink-0">
                <IconType mimeType={file.mime_type} />
              </span>
              <p className="text-ellipsis truncate whitespace-nowrap overflow-hidden">
                {file.name}
              </p>
            </span>
          </TableCell>
          <TableCell className={cn("font-medium w-25", foregroundColor)}>
            {formatBytes(file.size)}
          </TableCell>
          <TableCell className={cn("font-medium w-50", foregroundColor)}>
            {format(new Date(file.created_at), "dd 'de' MMMM 'del' yyyy", {
              locale: es,
            })}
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
                  onClick={() => setOpenChangeName(true)}
                >
                  <PenLine className="size-4" />
                  Cambiar nombre
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  onClick={handleDownloadFile}
                >
                  <Download className="size-4" />
                  Descargar
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2" onClick={handleViewInfo}>
                  <Info className="size-4" />
                  Ver información
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => setOpenManageVersions(true)}
                >
                  <History className="size-4" />
                  Administrar versiones
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => setOpenMoveTrash(true)}
                >
                  <Trash2 className="size-4" />
                  Mover a la papelera
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </TableCell>
          <FilePreviewSheet
            id={previewFileId ?? ""}
            open={openPreview}
            onOpenChange={setOpenPreview}
          />
          <ChangeNameDialog
            open={openChangeName}
            setOpen={setOpenChangeName}
            id={file.id}
            name={file.name}
          />
          <MoveTrashDialog
            open={openMoveTrash}
            setOpen={setOpenMoveTrash}
            id={file.id}
          />
          <ManageVersionsDialog
            open={openManageVersions}
            setOpen={setOpenManageVersions}
            fileId={file.id}
            fileName={file.name}
          />
        </TableRow>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem
          className="gap-2"
          onClick={() => setOpenChangeName(true)}
        >
          <PenLine className="size-4" />
          Cambiar nombre
        </ContextMenuItem>
        <ContextMenuItem className="gap-2" onClick={handleDownloadFile}>
          <Download className="size-4" />
          Descargar
        </ContextMenuItem>
        <ContextMenuItem className="gap-2" onClick={handleViewInfo}>
          <Info className="size-4" />
          Ver información
        </ContextMenuItem>
        <ContextMenuItem
          className="gap-2"
          onClick={() => setOpenManageVersions(true)}
        >
          <History className="size-4" />
          Administrar versiones
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem
          className="gap-2"
          onClick={() => setOpenMoveTrash(true)}
        >
          <Trash2 className="size-4" />
          Mover a la papelera
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};
