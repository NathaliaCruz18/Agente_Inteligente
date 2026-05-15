import { useState, useMemo, useCallback, useRef, type ReactNode } from "react";
import { ViewTableContext } from "../context";
import type { TableColumnConfig, ViewTableContextValue } from "../types";
import { DEFAULT_COLUMN_CONFIGS } from "../constants";
import { arrayMove } from "@dnd-kit/sortable";

interface Props {
  children: ReactNode;
}

export const ViewTableProvider: React.FC<Props> = ({ children }) => {
  const [allColumns, setAllColumns] = useState<TableColumnConfig[]>(
    DEFAULT_COLUMN_CONFIGS
  );
  const [columnsSheetOpen, setColumnsSheetOpen] = useState(false);

  // Visible columns (filtered by visible & ordered)
  const visibleColumns = useMemo(
    () => allColumns.filter((col) => col.visible),
    [allColumns]
  );

  // Reorder columns via DnD
  const reorderColumns = useCallback((activeId: string, overId: string) => {
    setAllColumns((prev) => {
      const oldIndex = prev.findIndex((c) => c.id === activeId);
      const newIndex = prev.findIndex((c) => c.id === overId);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  }, []);

  // Toggle column visibility
  const toggleColumnVisibility = useCallback((columnId: string) => {
    setAllColumns((prev) =>
      prev.map((col) =>
        col.id === columnId ? { ...col, visible: !col.visible } : col
      )
    );
  }, []);

  // Resize logic
  const resizeRef = useRef<{
    columnIndex: number;
    startX: number;
    startWidth: number;
  } | null>(null);

  const handleResizeStart = useCallback(
    (columnIndex: number, e: React.MouseEvent) => {
      e.preventDefault();
      const col = visibleColumns[columnIndex];
      if (!col) return;

      const startX = e.clientX;
      const startWidth = col.width;
      resizeRef.current = { columnIndex, startX, startWidth };

      const colId = col.id;
      const colMinWidth = col.minWidth;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const delta = moveEvent.clientX - startX;
        const newWidth = Math.max(colMinWidth, startWidth + delta);
        setAllColumns((prev) =>
          prev.map((c) => (c.id === colId ? { ...c, width: newWidth } : c))
        );
      };

      const handleMouseUp = () => {
        resizeRef.current = null;
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    },
    [visibleColumns]
  );

  const value: ViewTableContextValue = {
    visibleColumns,
    allColumns,
    columnsSheetOpen,
    setColumnsSheetOpen,
    reorderColumns,
    toggleColumnVisibility,
    handleResizeStart,
  };

  return (
    <ViewTableContext.Provider value={value}>
      {children}
    </ViewTableContext.Provider>
  );
};
