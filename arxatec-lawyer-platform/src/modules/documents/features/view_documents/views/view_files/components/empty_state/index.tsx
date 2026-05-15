import { FolderPlus } from "lucide-react";
import { useDragAndDrop } from "../../../../hooks";
import { ContextOptions } from "../context_options";
import { cn } from "@/utilities";
import { CustomToastLoad } from "../../../../components";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { useViewFilesContext } from "../../context";

interface Props {
  className?: string;
}

export const EmptyState: React.FC<Props> = ({ className }) => {
  const { folderId, module } = useDocumentsParams();
  const { uploadFiles } = useViewFilesContext();
  const {
    isDragging,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleClick,
    uploadingFolders,
  } = useDragAndDrop(folderId!, module!, uploadFiles);

  return (
    <>
      <ContextOptions>
        <div
          className={cn(
            "flex h-[calc(100vh-95px)]! bg-status-card-background-empty w-full rounded-md transition-colors cursor-pointer",
            isDragging && "border border-border bg-border",
            className
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClick}
        >
          <div className="w-full flex items-center justify-center pointer-events-none">
            <div className="max-w-sm w-full mx-auto items-center justify-center flex-col flex">
              <div
                className={cn(
                  "size-14 rounded-md bg-status-card-background-icon-empty flex items-center justify-center transition",
                  isDragging && "rotate-12"
                )}
              >
                <FolderPlus />
              </div>

              <h2 className="text-base font-normal text-primary text-center mt-4">
                Arrastra archivos o carpetas aquí
              </h2>

              <p className="text-base text-muted-foreground text-center">
                o haz clic para seleccionar archivos
              </p>
            </div>
          </div>
        </div>
      </ContextOptions>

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
