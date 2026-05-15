import { TableCell, TableRow } from "arxatec-ui";
import { FileType } from "@/types";
import { cn } from "@/utilities";
import { Folder } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getDocumentRoute } from "../../../../utilities";
import { VIEW } from "../../../../types";
import { useViewFilesContext } from "../../context";
import { useSelection } from "../../hooks";
import { useDocumentsParams } from "@/modules/documents/hooks";
import type { GoogleDriveItem } from "../../services";

interface Props {
  folder: GoogleDriveItem;
}

export const FolderRow: React.FC<Props> = ({ folder }) => {
  const { setFolders, setFolderId } = useViewFilesContext();
  const { workspaceId } = useDocumentsParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toggleSelect, selectedItems, clearSelection, toggleSelectVarious } =
    useSelection();

  const selectedFolder = selectedItems.some((item) => item.id === folder.id);
  const foregroundColor = selectedFolder && "text-selector-foreground";
  const containerColor =
    selectedFolder &&
    "bg-selector-background text-selector-foreground hover:bg-selector-background";

  const handleDoubleClick = () => {
    clearSelection();
    setFolders((prev) => [...prev, { name: folder.name, id: folder.id }]);
    setFolderId(folder.id);
    const route = getDocumentRoute(workspaceId!, VIEW.GOOGLE_DRIVE, folder.id);
    const accountId = searchParams.get("account_id");
    navigate(accountId ? `${route}?account_id=${accountId}` : route);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      toggleSelectVarious(folder.id, FileType.FOLDER);
    } else {
      toggleSelect(folder.id, FileType.FOLDER);
    }
  };

  return (
    <TableRow
      data-selectable-id={folder.id}
      data-selectable-type={FileType.FOLDER}
      className={cn("hover:transparent border-b!", containerColor)}
      onDoubleClick={handleDoubleClick}
      onClick={handleClick}
    >
      <TableCell className={cn("font-medium max-w-[150px]", foregroundColor)}>
        <span className="flex items-center gap-2 overflow-hidden">
          <span className="shrink-0">
            <Folder className="size-4" />
          </span>
          <p className="text-ellipsis truncate whitespace-nowrap overflow-hidden">
            {folder.name}
          </p>
        </span>
      </TableCell>
      <TableCell className="w-[50px]" />
    </TableRow>
  );
};
