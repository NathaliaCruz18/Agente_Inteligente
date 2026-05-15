import type { TableColumnConfig } from "../types";

export const DEFAULT_COLUMN_CONFIGS: TableColumnConfig[] = [
  { id: "title", label: "Nombre", width: 280, minWidth: 150, visible: true },
  {
    id: "description",
    label: "Descripción",
    width: 200,
    minWidth: 120,
    visible: true,
  },
  { id: "status", label: "Estado", width: 160, minWidth: 100, visible: true },
  {
    id: "due_date",
    label: "Fecha límite",
    width: 150,
    minWidth: 100,
    visible: true,
  },
  {
    id: "start_date",
    label: "Fecha inicio",
    width: 150,
    minWidth: 100,
    visible: false,
  },
];
