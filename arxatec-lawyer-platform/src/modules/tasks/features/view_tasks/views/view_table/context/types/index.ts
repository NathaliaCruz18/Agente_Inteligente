export interface TableColumnConfig {
  id: string;
  label: string;
  width: number;
  minWidth: number;
  visible: boolean;
}

export interface ViewTableContextValue {
  visibleColumns: TableColumnConfig[];
  allColumns: TableColumnConfig[];
  columnsSheetOpen: boolean;
  setColumnsSheetOpen: React.Dispatch<React.SetStateAction<boolean>>;
  reorderColumns: (activeId: string, overId: string) => void;
  toggleColumnVisibility: (columnId: string) => void;
  handleResizeStart: (columnIndex: number, e: React.MouseEvent) => void;
}
