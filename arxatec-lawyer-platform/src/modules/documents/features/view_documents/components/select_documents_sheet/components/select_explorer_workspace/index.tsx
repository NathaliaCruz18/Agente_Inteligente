import {
  ScrollArea,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "arxatec-ui";
import { FileType, type DocumentFile } from "@/types";
import { cn, formatBytes } from "@/utilities";
import type { Folder as FolderType } from "@/types/documents";
import type { SelectableDocumentKind } from "../../context/types";
import { format } from "date-fns-tz/format";
import { es } from "date-fns/locale";
import { File, Folder, HardDrive, History } from "lucide-react";
import { IconType } from "../../../icon_type";
import { SelectEmptyState } from "../select_empty_state";
import { SelectExplorerSelectableRoot } from "../select_explorer_selectable_root";

const tableShellClass =
  "border bg-card rounded-md relative overflow-hidden flex flex-col min-h-0 flex-1 h-full";

function kindSelected(
  selected: { id: string; kind: SelectableDocumentKind }[],
  id: string,
  kind: SelectableDocumentKind
) {
  return selected.some((s) => s.id === id && s.kind === kind);
}

interface Props {
  folders: FolderType[];
  files: DocumentFile[];
  selectedItems: { id: string; kind: SelectableDocumentKind }[];
  toggleItemSelection: (
    id: string,
    kind: SelectableDocumentKind,
    e: React.MouseEvent
  ) => void;
  setFolders: React.Dispatch<
    React.SetStateAction<{ name: string; id: string | null }[]>
  >;
  setFolderId: React.Dispatch<React.SetStateAction<string | null>>;
}

export const SelectExplorerWorkspace: React.FC<Props> = ({
  folders,
  files,
  selectedItems,
  toggleItemSelection,
  setFolders,
  setFolderId,
}) => {
  const isEmpty = files.length === 0 && folders.length === 0;

  if (isEmpty) {
    return <SelectEmptyState className="min-h-0 flex-1" />;
  }

  return (
    <SelectExplorerSelectableRoot className={cn(tableShellClass)}>
      <div className="border-b bg-card relative z-20 shrink-0">
        <Table classNameFather="border-none rounded-none overflow-visible">
          <TableHeader>
            <TableRow>
              <TableHead className="max-w-[150px]">
                <span className="flex items-center gap-2 text-sm text-foreground ">
                  <File className="size-4" />
                  Nombre
                </span>
              </TableHead>
              <TableHead className="w-[100px] text-sm text-foreground">
                <span className="flex items-center gap-2">
                  <HardDrive className="size-4" />
                  Tamaño
                </span>
              </TableHead>
              <TableHead className="w-[200px] text-sm text-foreground">
                <span className="flex items-center gap-2">
                  <History className="size-4" />
                  Fecha de creación
                </span>
              </TableHead>
            </TableRow>
          </TableHeader>
        </Table>
      </div>
      <ScrollArea className="flex-1 min-h-0 relative z-20">
        <Table classNameFather="border-none rounded-none overflow-visible">
          <TableBody className="border-none relative z-30">
            {folders.map((folder) => {
              const selected = kindSelected(selectedItems, folder.id, "folder");
              return (
                <TableRow
                  key={folder.id}
                  data-selectable-id={folder.id}
                  data-selectable-type={FileType.FOLDER}
                  className={cn(
                    "hover:transparent border-b! cursor-pointer",
                    selected &&
                      "bg-selector-background text-selector-foreground hover:bg-selector-background"
                  )}
                  onClick={(e) => toggleItemSelection(folder.id, "folder", e)}
                  onDoubleClick={() => {
                    setFolders((prev) => [
                      ...prev,
                      { name: folder.name, id: folder.id },
                    ]);
                    setFolderId(folder.id);
                  }}
                >
                  <TableCell
                    className={cn(
                      "font-medium max-w-[150px]",
                      selected && "text-selector-foreground"
                    )}
                  >
                    <span className="flex items-center gap-2 overflow-hidden">
                      <Folder className="size-4 shrink-0" />
                      <span className="truncate">{folder.name}</span>
                    </span>
                  </TableCell>
                  <TableCell
                    className={cn(
                      "w-[100px] text-muted-foreground",
                      selected && "text-selector-foreground"
                    )}
                  >
                    —
                  </TableCell>
                  <TableCell
                    className={cn(
                      "w-[200px]",
                      selected && "text-selector-foreground"
                    )}
                  >
                    {format(
                      new Date(folder.created_at),
                      "dd 'de' MMMM 'del' yyyy",
                      { locale: es }
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {files.map((file) => {
              const selected = kindSelected(selectedItems, file.id, "file");
              return (
                <TableRow
                  key={file.id}
                  data-selectable-id={file.id}
                  data-selectable-type={FileType.FILE}
                  className={cn(
                    "hover:transparent border-b! cursor-pointer",
                    selected &&
                      "bg-selector-background text-selector-foreground hover:bg-selector-background"
                  )}
                  onClick={(e) => toggleItemSelection(file.id, "file", e)}
                >
                  <TableCell
                    className={cn(
                      "font-medium max-w-[150px]",
                      selected && "text-selector-foreground"
                    )}
                  >
                    <span className="flex items-center gap-2 overflow-hidden">
                      <IconType mimeType={file.mime_type} />
                      <span className="truncate">{file.name}</span>
                    </span>
                  </TableCell>
                  <TableCell
                    className={cn(
                      "w-[100px]",
                      selected && "text-selector-foreground"
                    )}
                  >
                    {formatBytes(file.size)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "w-[200px]",
                      selected && "text-selector-foreground"
                    )}
                  >
                    {format(
                      new Date(file.created_at),
                      "dd 'de' MMMM 'del' yyyy",
                      { locale: es }
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </ScrollArea>
    </SelectExplorerSelectableRoot>
  );
};
