import {
  Button,
  ButtonGroup,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "arxatec-ui";
import { Search, Trash2, X } from "lucide-react";
import { useViewTrashContext } from "../../context";
import { useRestoreQueue, useDeleteQueue } from "../../../../hooks";
import { CustomToastLoad } from "../../../../components/custom_toast_load";
import { FileType } from "@/types";
import { useSelection } from "../../hooks";
import { FILES_TYPES, FORMAT_TYPES } from "../../../../constants";
import { useMediaQuery } from "@/hooks";

export const SelectionBar = () => {
  const { restoreItems, restoringItems } = useRestoreQueue();
  const { deleteItems, deletingItems } = useDeleteQueue();
  const {
    selectedItems,
    handleTypeChange,
    handleFormatChange,
    data,
    handleSearch,
    search,
  } = useViewTrashContext();
  const { clearSelection } = useSelection();
  const isLargeScreen = useMediaQuery("(min-width: 640px)");

  const handleDelete = () => {
    const itemsToDelete = selectedItems.map((item) => {
      let name = "";
      if (item.type === FileType.FILE) {
        name = data?.files.find((f) => f.id === item.id)?.name || "Archivo";
      } else {
        name = data?.folders.find((f) => f.id === item.id)?.name || "Carpeta";
      }
      return { ...item, name };
    });

    deleteItems(itemsToDelete);
    clearSelection();
  };

  const handleRestore = () => {
    const itemsToRestore = selectedItems.map((item) => {
      let name = "";
      if (item.type === FileType.FILE) {
        name = data?.files.find((f) => f.id === item.id)?.name || "Archivo";
      } else {
        name = data?.folders.find((f) => f.id === item.id)?.name || "Carpeta";
      }
      return { ...item, name };
    });

    restoreItems(itemsToRestore);
    clearSelection();
  };

  return (
    <>
      {selectedItems && selectedItems.length > 0 ? (
        <div className="bg-accent flex flex-wrap items-center justify-between rounded-md gap-2 text-foreground text-sm mb-2 sm:p-0.5 p-2">
          <div className="flex items-center gap-2">
            <Button
              className="size-7"
              variant="ghost"
              size="icon"
              onClick={clearSelection}
            >
              <X className="size-4" />
            </Button>
            {selectedItems.length} seleccionados
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1 w-full sm:w-auto">
            <ButtonGroup
              orientation={isLargeScreen ? "horizontal" : "vertical"}
              className="flex-col sm:flex-row w-full sm:w-auto"
            >
              <Button
                size="sm"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={handleRestore}
              >
                <Trash2 className="size-4" />
                Recuperar
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={handleDelete}
              >
                <Trash2 className="size-4" />
                Eliminar definitivamente
              </Button>
            </ButtonGroup>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 flex-wrap mb-2">
          <div className="w-full flex items-center relative flex-1">
            <Search className="absolute top-0 bottom-0 left-2 size-4 text-muted-foreground my-auto" />
            <Input
              size="sm"
              className="w-full pl-7"
              placeholder="Buscar en documentos"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>
          <Select
            onValueChange={(value) =>
              handleTypeChange(
                value === "todos" ? undefined : (value as FileType)
              )
            }
          >
            <SelectTrigger
              size="sm"
              className="w-full sm:w-[240px]"
              defaultValue="todos"
            >
              <SelectValue placeholder="Filtrar por tipo" />
            </SelectTrigger>
            <SelectContent className="w-full sm:w-[240px]">
              {FILES_TYPES.map((files) => (
                <SelectItem key={files.value} value={files.value}>
                  <files.icon className="size-4" />
                  {files.label}
                </SelectItem>
              ))}
              <SelectItem value="todos">Todos</SelectItem>
            </SelectContent>
          </Select>
          <Select
            onValueChange={(value) =>
              handleFormatChange(value === "todos" ? undefined : value)
            }
          >
            <SelectTrigger
              size="sm"
              className="w-full sm:w-[240px]"
              defaultValue="todos"
            >
              <SelectValue placeholder="Filtrar por formato" />
            </SelectTrigger>
            <SelectContent className="w-full sm:w-[240px]">
              {FORMAT_TYPES.map((format) => (
                <SelectItem
                  key={JSON.stringify(format.value)}
                  value={JSON.stringify(format.value)}
                >
                  <format.icon className="size-4" />
                  {format.label}
                </SelectItem>
              ))}
              <SelectItem value="todos">Todos</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      <CustomToastLoad files={restoringItems} action="restore" />
      <CustomToastLoad files={deletingItems} action="delete" />
    </>
  );
};
