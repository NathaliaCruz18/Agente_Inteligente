import { Button, ButtonGroup, Input } from "arxatec-ui";
import { Download, Search, X } from "lucide-react";
import { useViewFilesContext } from "../../context";
import { useSelection } from "../../hooks";
import { useMediaQuery } from "@/hooks";
import { downloadGoogleDriveFile } from "../../services";
import { useDocumentsParams } from "@/modules/documents/hooks";
import { toast } from "sonner";

export const SelectionBar = () => {
  const { selectedItems, data, googleAccountId, search, handleSearch } =
    useViewFilesContext();
  const { workspaceId } = useDocumentsParams();
  const { clearSelection } = useSelection();
  const isLargeScreen = useMediaQuery("(min-width: 640px)");

  const handleDownload = async () => {
    for (const item of selectedItems) {
      const file = data?.files.find((f) => f.id === item.id);
      if (file) {
        try {
          await downloadGoogleDriveFile(
            workspaceId!,
            file.id,
            file.name,
            googleAccountId
          );
        } catch {
          toast.error(`Error al descargar ${file.name}`);
        }
      }
    }
  };

  return (
    <>
      {selectedItems && selectedItems.length > 0 ? (
        <div className="bg-accent flex flex-wrap items-center justify-between rounded-md gap-2 text-foreground text-sm mb-2 p-2 sm:p-0.5">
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
              placeholder="Buscar en Google Drive"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>
        </div>
      )}
    </>
  );
};
