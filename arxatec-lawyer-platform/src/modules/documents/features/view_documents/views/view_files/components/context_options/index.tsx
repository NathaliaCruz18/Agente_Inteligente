import { FileUp, FolderPlus, FolderUp } from "lucide-react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "arxatec-ui";
import { useState, type ReactNode } from "react";
import {
  useFilePicker,
  useFolderPicker,
  useUploadFolderQueue,
} from "../../../../hooks";
import { useViewFilesContext } from "../../context";
import {
  CreateFolderDialog,
  CustomToastLoad,
  FileConflictDialog,
} from "../../../../components";
import { cn } from "@/utilities";
import { VIEW } from "../../../../types";
import { useDocumentsParams } from "@/modules/documents/hooks";

interface ContextOptionsProps {
  children?: ReactNode;
  className?: string;
}

export const ContextOptions = ({
  children,
  className,
}: ContextOptionsProps) => {
  const { folderId, module } = useDocumentsParams();
  const { uploadFiles, conflict } = useViewFilesContext();
  const { uploadingFolders, uploadFolder } = useUploadFolderQueue();
  const [open, setOpen] = useState(false);
  const { openFolderPicker } = useFolderPicker({
    onFolderSelected: (files) => {
      uploadFolder(files, module || VIEW.UNIT, folderId!);
    },
  });
  const { openFilePicker } = useFilePicker({
    multiple: true,
    onFilesSelected: (files) => {
      uploadFiles(files, module || VIEW.UNIT, folderId!);
    },
  });
  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild className={cn("w-full h-full", className)}>
          {children || <button className="w-full h-full" />}
        </ContextMenuTrigger>
        <ContextMenuContent className="w-62.5">
          <ContextMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setOpen(true);
            }}
          >
            <FolderPlus className="size-4" />
            Nueva carpeta
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem
            onSelect={(e) => {
              e.preventDefault();
              openFilePicker();
            }}
          >
            <FileUp className="size-4" />
            Subir archivo
          </ContextMenuItem>
          <ContextMenuItem
            onSelect={(e) => {
              e.preventDefault();
              openFolderPicker();
            }}
          >
            <FolderUp className="size-4" />
            Subir carpeta
          </ContextMenuItem>
          <CreateFolderDialog open={open} setOpen={setOpen} />
        </ContextMenuContent>
      </ContextMenu>
      <FileConflictDialog
        open={!!conflict}
        onOpenChange={(open: boolean) => !open && conflict?.onResolve("cancel")}
        fileName={conflict?.file.name || ""}
        onReplace={() => conflict?.onResolve("replace")}
        onKeepBoth={() => conflict?.onResolve("keep-both")}
        onCancel={() => conflict?.onResolve("cancel")}
      />
      {uploadingFolders.length > 0 && (
        <CustomToastLoad
          type="folder"
          files={uploadingFolders.map((folder) => ({
            id: folder.id,
            name: `${folder.name} (${folder.uploadedFiles}/${folder.totalFiles})`,
            isPending: folder.isPending,
            isError: folder.isError,
            isSuccess: folder.isSuccess,
          }))}
        />
      )}
    </>
  );
};
