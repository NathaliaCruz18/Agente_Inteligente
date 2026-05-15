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
  Info,
  Minus,
  PenLine,
  Trash2,
} from "lucide-react";
import { ChangeNameDialog, MoveTrashDialog } from "../../../../components";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDocumentRoute } from "../../../../utilities";
import type { View } from "../../../../types";
import { useViewFilesContext } from "../../context";
import { useSelection } from "../../hooks";
import { useDownloadFiles } from "../../../../hooks";
import { useDocumentsParams } from "@/modules/documents/hooks";

interface Props {
  folder: FolderType;
}

export const FolderRow: React.FC<Props> = ({ folder }) => {
  const { setFolders, setFolderId } = useViewFilesContext();
  const { workspaceId, module } = useDocumentsParams();
  const navigate = useNavigate();
  const {
    toggleSelect,
    openInfo,
    selectedItems,
    clearSelection,
    toggleSelectVarious,
  } = useSelection();
  const [openChangeName, setOpenChangeName] = useState(false);
  const [openMoveTrash, setOpenMoveTrash] = useState(false);
  const { downloadFilesMutate } = useDownloadFiles();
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

  const handleDownload = async () =>
    downloadFilesMutate([{ id: folder.id, type: FileType.FOLDER }]);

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
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => setOpenChangeName(true)}
                >
                  <PenLine className="size-4" />
                  Cambiar nombre
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2" onClick={handleDownload}>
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
                  onClick={() => setOpenMoveTrash(true)}
                >
                  <Trash2 className="size-4" />
                  Mover a la papelera
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </TableCell>
          <ChangeNameDialog
            open={openChangeName}
            setOpen={setOpenChangeName}
            id={folder.id}
            name={folder.name}
            isFolder={true}
          />
          <MoveTrashDialog
            open={openMoveTrash}
            setOpen={setOpenMoveTrash}
            id={folder.id}
            isFolder={true}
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
        <ContextMenuItem className="gap-2" onClick={handleDownload}>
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
          onClick={() => setOpenMoveTrash(true)}
        >
          <Trash2 className="size-4" />
          Mover a la papelera
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};
