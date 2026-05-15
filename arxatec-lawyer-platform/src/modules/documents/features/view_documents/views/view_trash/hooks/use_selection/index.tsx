import { useCallback } from "react";
import type { Box } from "@air/react-drag-to-select";
import type { FileType } from "@/types";
import { useViewTrashContext } from "../../context";

export const useSelection = () => {
  const { selectedItems, setSelectedItems, setViewInfo, selectableRef } =
    useViewTrashContext();

  const toggleSelect = useCallback(
    (id: string, type: FileType) => {
      setSelectedItems([{ id, type }]);
    },
    [setSelectedItems]
  );

  const toggleSelectVarious = useCallback(
    (id: string, type: FileType) => {
      setSelectedItems((prev) =>
        prev.some((item) => item.id === id)
          ? prev.filter((item) => item.id !== id)
          : [...prev, { id, type }]
      );
    },
    [setSelectedItems]
  );

  const clearSelection = useCallback(() => {
    setSelectedItems([]);
  }, [setSelectedItems]);

  const openInfo = useCallback(
    (type: FileType, id: string, active?: boolean) => {
      setViewInfo((prev) => ({
        ...prev,
        type,
        id,
        ...(active !== undefined && { active }),
      }));
    },
    [setViewInfo]
  );

  const handleDragSelection = useCallback(
    (box: Box) => {
      if (!selectableRef.current) return;

      const selectableElements = selectableRef.current.querySelectorAll(
        "[data-selectable-id]"
      );

      const newSelected: { id: string; type: FileType }[] = [];

      selectableElements.forEach((element) => {
        const rect = element.getBoundingClientRect();
        const intersects =
          box.left < rect.right &&
          box.left + box.width > rect.left &&
          box.top < rect.bottom &&
          box.top + box.height > rect.top;

        if (intersects) {
          const id = element.getAttribute("data-selectable-id");
          const type = element.getAttribute("data-selectable-type");
          if (id && type) {
            newSelected.push({ id, type: type as FileType });
          }
        }
      });

      setSelectedItems(newSelected);
    },
    [selectableRef, setSelectedItems]
  );

  return {
    selectedItems,
    toggleSelect,
    toggleSelectVarious,
    clearSelection,
    openInfo,
    handleDragSelection,
  };
};
