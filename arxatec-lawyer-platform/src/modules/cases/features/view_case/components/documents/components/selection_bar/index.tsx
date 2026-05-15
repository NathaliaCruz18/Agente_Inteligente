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
import { Download, Search, Trash2, X } from "lucide-react";
import {
  useCaseDocumentsContext,
  useCaseDocumentsSelection,
} from "../../context";
import {
  useDownloadFiles,
  useArchiveQueue,
} from "@/modules/documents/features/view_documents/hooks";
import { CustomToastLoad } from "@/modules/documents/features/view_documents/components/custom_toast_load";
import { FileType } from "@/types";
import {
  FILES_TYPES,
  FORMAT_TYPES,
} from "@/modules/documents/features/view_documents/constants";
import { useMediaQuery } from "@/hooks";

export const SelectionBar = () => {
  const { downloadFilesMutate } = useDownloadFiles();
  const { deleteItems, deletingItems } = useArchiveQueue();
  const {
    selectedItems,
    handleTypeChange,
    handleFormatChange,
    data,
    search,
    handleSearch,
    refresh,
  } = useCaseDocumentsContext();
  const { clearSelection } = useCaseDocumentsSelection();
  const isLargeScreen = useMediaQuery("(min-width: 640px)");

  const handleDelete = async () => {
    const itemsToDelete = selectedItems.map((item) => {
      let name = "";
      if (item.type === FileType.FILE) {
        name = data?.files.find((f) => f.id === item.id)?.name || "Archivo";
      } else {
        name = data?.folders.find((f) => f.id === item.id)?.name || "Carpeta";
      }
      return { ...item, name };
    });

    await deleteItems(itemsToDelete);
    clearSelection();
    refresh();
  };

  const handleDownload = () => {
    downloadFilesMutate(selectedItems as { id: string; type: FileType }[]);
  };

  return (
    <>
      {selectedItems && selectedItems.length > 0 ? (
        <div className="bg-accent flex flex-wrap items-center justify-between rounded-md gap-2 text-foreground text-sm mb-2  p-2 sm:p-0.5">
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
                variant="outline"
                className="w-full sm:w-auto"
                size="sm"
                onClick={handleDownload}
              >
                <Download className="size-4" />
                Descargar
              </Button>
              <Button
                variant="outline"
                className="w-full sm:w-auto"
                size="sm"
                onClick={() => void handleDelete()}
              >
                <Trash2 className="size-4" />
                Mover a la papelera
              </Button>
            </ButtonGroup>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 flex-wrap mb-2">
          <div className="w-full flex items-center relative flex-1">
            <Search className=" absolute top-0 bottom-0 left-2 size-4 text-muted-foreground my-auto" />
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
      <CustomToastLoad files={deletingItems} action="delete" />
    </>
  );
};
