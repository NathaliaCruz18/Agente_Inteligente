import { useState, useRef } from "react";
import { useRestoreFile } from "../use_restore_file";
import { useRestoreFolder } from "../use_restore_folder";
import { FileType } from "@/types";
import { useQueryClient } from "@tanstack/react-query";

interface RestoringItem {
  id: string;
  name: string;
  type: FileType;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
}

export const useRestoreQueue = () => {
  const [restoringItems, setRestoringItems] = useState<RestoringItem[]>([]);
  const restoreQueueRef = useRef<number>(0);
  const { restoreFileAsync } = useRestoreFile();
  const { restoreFolderAsync } = useRestoreFolder();
  const queryClient = useQueryClient();

  const restoreItems = async (
    items: { id: string; name: string; type: FileType }[]
  ) => {
    const initialItems = items.map((item) => ({
      ...item,
      isPending: true,
      isError: false,
      isSuccess: false,
    }));

    setRestoringItems((prev) => [...prev, ...initialItems]);
    restoreQueueRef.current += items.length;

    for (const item of items) {
      try {
        if (item.type === FileType.FILE) {
          await restoreFileAsync({ fileId: item.id });
        } else {
          await restoreFolderAsync({ folderId: item.id });
        }

        setRestoringItems((prev) =>
          prev.map((f) =>
            f.id === item.id ? { ...f, isPending: false, isSuccess: true } : f
          )
        );
      } catch (error) {
        console.error("Error restoring item:", error);
        setRestoringItems((prev) =>
          prev.map((f) =>
            f.id === item.id ? { ...f, isPending: false, isError: true } : f
          )
        );
      } finally {
        restoreQueueRef.current -= 1;
        if (restoreQueueRef.current === 0) {
          queryClient.invalidateQueries({ queryKey: ["documents"] });
          setTimeout(() => setRestoringItems([]), 1000);
        }
      }
    }
  };

  return {
    restoringItems,
    restoreItems,
  };
};
