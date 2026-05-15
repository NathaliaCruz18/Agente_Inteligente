import { FolderPlus } from "lucide-react";
import { ContextOptions } from "../context_options";
import { cn } from "@/utilities";
import { useDragAndDrop } from "@/modules/documents/features/view_documents/hooks";
import { CustomToastLoad } from "@/modules/documents/features/view_documents/components";
import { VIEW } from "@/modules/documents/features/view_documents/types";
import { useCaseDocumentsContext } from "../../context";

interface Props {
  className?: string;
  id: string;
}

export const EmptyState: React.FC<Props> = ({ className, id }) => {
  const { uploadFiles } = useCaseDocumentsContext();
  const {
    isDragging,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleClick,
    uploadingFolders,
  } = useDragAndDrop(id, VIEW.CASES, uploadFiles);

  return (
    <>
      <ContextOptions id={id}>
        <div
          className={cn(
            "flex h-[calc(100vh-73px)]! bg-status-card-background-empty w-full rounded-md transition-colors cursor-pointer",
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
