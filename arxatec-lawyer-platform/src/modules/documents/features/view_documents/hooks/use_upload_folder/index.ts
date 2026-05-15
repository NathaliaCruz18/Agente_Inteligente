import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFolder, uploadFile } from "../../services";
import { toast } from "sonner";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { isPlanCapacityError, PLAN_CAPACITY_REASON } from "@/constants";
import { useMigratePlanDialog } from "@/hooks";

interface FolderStructure {
  [folderPath: string]: string; // folderPath -> folderId
}

export const useUploadFolder = () => {
  const { workspaceId } = useDocumentsParams();
  const queryClient = useQueryClient();
  const openMigratePlan = useMigratePlanDialog((s) => s.open);

  const mutation = useMutation({
    mutationFn: async ({
      files,
      module,
      id,
    }: {
      files: File[];
      module: string;
      id?: string;
    }) => {
      const folderStructure: FolderStructure = {};

      // Get and sort unique folder paths
      const folderPaths = new Set<string>();
      files.forEach((file) => {
        const path = file.webkitRelativePath;
        const parts = path.split("/");
        // Ignore the last element (file name)
        for (let i = 1; i < parts.length; i++) {
          const folderPath = parts.slice(0, i).join("/");
          folderPaths.add(folderPath);
        }
      });

      // Order folders by depth (from least to most deep)
      const sortedFolderPaths = Array.from(folderPaths).sort(
        (a, b) => a.split("/").length - b.split("/").length
      );

      // Create folders in order
      for (const folderPath of sortedFolderPaths) {
        const parts = folderPath.split("/");
        const folderName = parts[parts.length - 1];

        // Get the parent folder ID - use current folderId as root (can be undefined for root folder)
        let parentId = id;
        if (parts.length > 1) {
          const parentPath = parts.slice(0, -1).join("/");
          parentId = folderStructure[parentPath];
        }

        // Create the folder and save its ID
        const response = await createFolder(
          workspaceId!,
          folderName,
          module,
          parentId!
        );
        folderStructure[folderPath] = response.id;
      }

      // Upload files to their respective folders
      for (const file of files) {
        const path = file.webkitRelativePath;
        const parts = path.split("/");

        // Determine which folder the file should go to - use current folderId as default
        let targetFolderId = id;
        if (parts.length > 1) {
          const fileFolderPath = parts.slice(0, -1).join("/");
          targetFolderId = folderStructure[fileFolderPath];
        }

        await uploadFile(workspaceId!, file, module, targetFolderId!);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      queryClient.invalidateQueries({ queryKey: ["storage-quota"] });
      queryClient.invalidateQueries({ queryKey: ["case-documents"] });
    },
  });

  const uploadFolderMutate = async (
    files: File[],
    module: string,
    id?: string
  ) => {
    if (files.length === 0) {
      toast.error("No se pueden subir carpetas vacías");
      return;
    }

    const toastId = toast.loading("Subiendo carpeta...");
    try {
      await mutation.mutateAsync({ files, module, id });
      toast.success("Carpeta subida correctamente", { id: toastId });
    } catch (error: unknown) {
      if (isPlanCapacityError(error)) {
        toast.dismiss(toastId);
        openMigratePlan(PLAN_CAPACITY_REASON.STORAGE);
      } else {
        toast.error("Error al subir la carpeta", { id: toastId });
      }
    }
  };

  return {
    uploadFolderMutate,
    isPending: mutation.isPending,
  };
};
