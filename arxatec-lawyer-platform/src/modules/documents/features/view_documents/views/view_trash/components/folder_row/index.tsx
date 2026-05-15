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
import { FileType, type Folder as FolderType } from "@/types";
import { cn } from "@/utilities";
import { format } from "date-fns-tz/format";
import { es } from "date-fns/locale";
import {
  Download,
  Ellipsis,
  Folder,
  History,
  Info,
  Minus,
  Trash2,
} from "lucide-react";
import { DeleteDialog } from "../../../../components";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDocumentRoute } from "../../../../utilities";
import type { View } from "../../../../types";
import { useViewTrashContext } from "../../context";
import { useSelection } from "../../hooks";
import { useRestoreFolder } from "../../../../hooks";
import { useDocumentsParams } from "@/modules/documents/hooks";

interface Props {
  folder: FolderType;
}

export const FolderRow: React.FC<Props> = ({ folder }) => {
  const { setFolders, setFolderId } = useViewTrashContext();
  const { workspaceId, module } = useDocumentsParams();
  const navigate = useNavigate();
  const { restoreFolderMutate } = useRestoreFolder();
  const {
    toggleSelect,
    openInfo,
    selectedItems,
    clearSelection,
    toggleSelectVarious,
  } = useSelection();
  const [openDelete, setOpenDelete] = useState(false);
  const selectedFolder = selectedItems.some((item) => item.id === folder.id);
  const foregroundColor = selectedFolder && "text-selector-foreground";
  const containerColor =
    selectedFolder &&
    "bg-selector-background text-selector-foreground hover:bg-selector-background";

  const handleDoubleClick = () => {
    clearSelection();
    setFolders((prev) => [...prev, { name: folder.name, id: folder.id }]);
    setFolderId(folder.id);

    navigate(getDocumentRoute(workspaceId!, module as View, folder.id));
  };

  const handleClick = (e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      toggleSelectVarious(folder.id, FileType.FOLDER);
    } else {
      toggleSelect(folder.id, FileType.FOLDER);
    }
    openInfo(FileType.FOLDER, folder.id);
  };

  const handleViewInfo = (e: React.MouseEvent) => {
    e.stopPropagation();
    openInfo(FileType.FOLDER, folder.id, true);
  };

  const handleRestore = () => restoreFolderMutate(folder.id);

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <TableRow
          data-selectable-id={folder.id}
          data-selectable-type={FileType.FOLDER}
          className={cn("hover:transparent border-b!", containerColor)}
          onDoubleClick={handleDoubleClick}
          onClick={handleClick}
        >
          <TableCell
            className={cn("font-medium max-w-[150px]", foregroundColor)}
          >
            <span className="flex items-center gap-2 overflow-hidden">
              <span className="shrink-0">
                <Folder className="size-4" />
              </span>
              <p className="text-ellipsis truncate whitespace-nowrap overflow-hidden">
                {folder.name}
              </p>
            </span>
          </TableCell>
          <TableCell className="w-[100px]">
            <Minus className={cn("size-4", foregroundColor)} />
          </TableCell>
          <TableCell className={cn("w-[200px]", foregroundColor)}>
            {format(new Date(folder.created_at), "dd 'de' MMMM 'del' yyyy", {
              locale: es,
            })}
          </TableCell>
          <TableCell className="w-[50px]">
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
                <DropdownMenuItem className="gap-2" onClick={handleRestore}>
                  <History className="size-4" />
                  Restaurar
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2">
                  <Download className="size-4" />
                  Descargar
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2" onClick={handleViewInfo}>
                  <Info className="size-4" />
                  Ver información
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2"
                  variant="destructive"
                  onClick={() => setOpenDelete(true)}
                >
                  <Trash2 className="size-4" />
                  Eliminar definitivamente
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </TableCell>
          <DeleteDialog
            open={openDelete}
            setOpen={setOpenDelete}
            id={folder.id}
            isFolder={true}
          />
        </TableRow>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem className="gap-2" onClick={handleRestore}>
          <History className="size-4" />
          Restaurar
        </ContextMenuItem>
        <ContextMenuItem className="gap-2">
          <Download className="size-4" />
          Descargar
        </ContextMenuItem>
        <ContextMenuItem className="gap-2" onClick={handleViewInfo}>
          <Info className="size-4" />
          Ver información
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem
          className="gap-2"
          variant="destructive"
          onClick={() => setOpenDelete(true)}
        >
          <Trash2 className="size-4" />
          Eliminar definitivamente
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};
