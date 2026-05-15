import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFolder, uploadFile } from "../../services";
import type { View } from "../../types";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { isPlanCapacityError, PLAN_CAPACITY_REASON } from "@/constants";
import { useMigratePlanDialog } from "@/hooks";

interface UploadingFolder {
  id: string;
  name: string;
  totalFiles: number;
  uploadedFiles: number;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
}

interface FolderStructure {
  [folderPath: string]: string;
}

export const useUploadFolderQueue = () => {
  const [uploadingFolders, setUploadingFolders] = useState<UploadingFolder[]>(
    []
  );
  const uploadQueueRef = useRef<number>(0);
  const queryClient = useQueryClient();
  const { workspaceId } = useDocumentsParams();
  const openMigratePlan = useMigratePlanDialog((s) => s.open);
  const mutation = useMutation({
    mutationFn: async ({
      files,
      module,
      id,
      folderId,
    }: {
      files: File[];
      module: string;
      id?: string;
      folderId: string;
    }) => {
      const folderStructure: FolderStructure = {};

      // Get and sort unique folder paths
      const folderPaths = new Set<string>();
      files.forEach((file) => {
        const path = file.webkitRelativePath;
        const parts = path.split("/");
        for (let i = 1; i < parts.length; i++) {
          const folderPath = parts.slice(0, i).join("/");
          folderPaths.add(folderPath);
        }
      });

      const sortedFolderPaths = Array.from(folderPaths).sort(
        (a, b) => a.split("/").length - b.split("/").length
      );

      // Create folders in order
      for (const folderPath of sortedFolderPaths) {
        const parts = folderPath.split("/");
        const folderName = parts[parts.length - 1];

        let parentId = id;
        if (parts.length > 1) {
          const parentPath = parts.slice(0, -1).join("/");
          parentId = folderStructure[parentPath];
        }

        const response = await createFolder(
          workspaceId!,
          folderName,
          module,
          parentId!
        );
        folderStructure[folderPath] = response.id;
      }

      // Upload files to their respective folders
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const path = file.webkitRelativePath;
        const parts = path.split("/");

        let targetFolderId = id;
        if (parts.length > 1) {
          const fileFolderPath = parts.slice(0, -1).join("/");
          targetFolderId = folderStructure[fileFolderPath];
        }

        await uploadFile(workspaceId!, file, module, targetFolderId!);

        // Update progress
        setUploadingFolders((prev) =>
          prev.map((f) =>
            f.id === folderId ? { ...f, uploadedFiles: i + 1 } : f
          )
        );
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      queryClient.invalidateQueries({ queryKey: ["storage-quota"] });
      queryClient.invalidateQueries({ queryKey: ["case-documents"] });
    },
  });

  const uploadFolder = async (files: File[], module: View, id?: string) => {
    const filesByFolder: Record<string, File[]> = {};

    files.forEach((file) => {
      const pathParts = file.webkitRelativePath.split("/");
      const rootFolder = pathParts[0] || "Unknown";
      if (!filesByFolder[rootFolder]) {
        filesByFolder[rootFolder] = [];
      }
      filesByFolder[rootFolder].push(file);
    });

    const folderEntries = Object.entries(filesByFolder);

    const promises = folderEntries.map(
      async ([folderName, folderFiles], index) => {
        const batchId = Date.now() + index;
        const folderId = `${batchId}`;

        const newFolder: UploadingFolder = {
          id: folderId,
          name: folderName,
          totalFiles: folderFiles.length,
          uploadedFiles: 0,
          isPending: true,
          isError: false,
          isSuccess: false,
        };

        setUploadingFolders((prev) => [...prev, newFolder]);
        uploadQueueRef.current += 1;

        try {
          await mutation.mutateAsync({
            files: folderFiles,
            module,
            id,
            folderId,
          });
          setUploadingFolders((prev) =>
            prev.map((f) =>
              f.id === folderId
                ? { ...f, isPending: false, isSuccess: true }
                : f
            )
          );
        } catch (error: unknown) {
          setUploadingFolders((prev) =>
            prev.map((f) =>
              f.id === folderId ? { ...f, isPending: false, isError: true } : f
            )
          );
          if (isPlanCapacityError(error)) {
            openMigratePlan(PLAN_CAPACITY_REASON.STORAGE);
          }
        } finally {
          uploadQueueRef.current -= 1;
          if (uploadQueueRef.current === 0) {
            setTimeout(() => setUploadingFolders([]), 1000);
          }
        }
      }
    );

    await Promise.all(promises);
  };

  return {
    uploadingFolders,
    uploadFolder,
  };
};
