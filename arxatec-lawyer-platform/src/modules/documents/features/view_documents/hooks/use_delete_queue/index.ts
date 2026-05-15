import { useState, useRef } from "react";
import { useDeleteFile } from "../use_delete_file";
import { useDeleteFolder } from "../use_delete_folder";
import { FileType } from "@/types";
import { useQueryClient } from "@tanstack/react-query";

interface DeletingItem {
  id: string;
  name: string;
  type: FileType;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
}

export const useDeleteQueue = () => {
  const [deletingItems, setDeletingItems] = useState<DeletingItem[]>([]);
  const deleteQueueRef = useRef<number>(0);
  const { deleteFileAsync } = useDeleteFile();
  const { deleteFolderAsync } = useDeleteFolder();
  const queryClient = useQueryClient();

  const deleteItems = async (
    items: { id: string; name: string; type: FileType }[]
  ) => {
    const initialItems = items.map((item) => ({
      ...item,
      isPending: true,
      isError: false,
      isSuccess: false,
    }));

    setDeletingItems((prev) => [...prev, ...initialItems]);
    deleteQueueRef.current += items.length;

    for (const item of items) {
      try {
        if (item.type === FileType.FILE) {
          await deleteFileAsync({ fileId: item.id });
        } else {
          await deleteFolderAsync({ folderId: item.id });
        }

        setDeletingItems((prev) =>
          prev.map((f) =>
            f.id === item.id ? { ...f, isPending: false, isSuccess: true } : f
          )
        );
      } catch (error) {
        console.error("Error deleting item:", error);
        setDeletingItems((prev) =>
          prev.map((f) =>
            f.id === item.id ? { ...f, isPending: false, isError: true } : f
          )
        );
      } finally {
        deleteQueueRef.current -= 1;
        if (deleteQueueRef.current === 0) {
          queryClient.invalidateQueries({ queryKey: ["documents"] });
          queryClient.invalidateQueries({ queryKey: ["storage-quota"] });
          setTimeout(() => setDeletingItems([]), 1000);
        }
      }
    }
  };

  return {
    deletingItems,
    deleteItems,
  };
};
