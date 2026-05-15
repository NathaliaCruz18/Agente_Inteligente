import { FileUp, FolderPlus, FolderUp } from "lucide-react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "arxatec-ui";
import { CreateFolderDialog } from "..";
import { useState, type ReactNode } from "react";
import { cn } from "@/utilities";
import { MODULE } from "@/types";
import {
  useFilePicker,
  useFolderPicker,
  useUploadFolderQueue,
} from "@/modules/documents/features/view_documents/hooks";
import { CustomToastLoad } from "@/modules/documents/features/view_documents/components";
import { useCaseDocumentsContext } from "../../context";

interface Props {
  children?: ReactNode;
  className?: string;
  id: string;
}

export const ContextOptions: React.FC<Props> = ({
  children,
  className,
  id,
}) => {
  const { uploadFiles } = useCaseDocumentsContext();
  const { uploadingFolders, uploadFolder } = useUploadFolderQueue();
  const [open, setOpen] = useState(false);
  const { openFolderPicker } = useFolderPicker({
    onFolderSelected: (files) => {
      uploadFolder(files, MODULE.CASES, id);
    },
  });
  const { openFilePicker } = useFilePicker({
    multiple: true,
    onFilesSelected: (files) => {
      uploadFiles(files, MODULE.CASES, id);
    },
  });
  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild className={cn("w-full h-full", className)}>
          {children || <button className="w-full h-full" />}
        </ContextMenuTrigger>
        <ContextMenuContent className="w-[250px]">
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
          <CreateFolderDialog open={open} setOpen={setOpen} id={id} />
        </ContextMenuContent>
      </ContextMenu>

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
