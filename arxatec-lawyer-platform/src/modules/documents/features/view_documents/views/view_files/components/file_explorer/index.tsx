import { useSelectionContainer } from "@air/react-drag-to-select";
import { useViewFilesContext } from "../../context";
import {
  AsyncBoundary,
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  ScrollArea,
} from "arxatec-ui";
import {
  LoadingState,
  ErrorState,
  EmptyState,
  FolderRow,
  FileRow,
  ContextOptions,
} from "..";
import { UploadFilesToast } from "../../../../components";
import { HardDrive, File, History, Menu } from "lucide-react";
import { useSelection } from "../../hooks";
import { useEffect } from "react";

export const FileExplorer = () => {
  const { selectableRef, data, isPending, isError, uploadingFiles } =
    useViewFilesContext();
  const { handleDragSelection, clearSelection } = useSelection();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearSelection();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [clearSelection]);

  const { DragSelection } = useSelectionContainer({
    onSelectionChange: handleDragSelection,
    eventsElement: selectableRef.current,
    selectionProps: {
      style: {
        zIndex: 50,
        border: "none",
        borderRadius: 4,
        backgroundColor: "var(--selector-rectangle)",
        opacity: 0.5,
      },
    },
  });
  return (
    <>
    {uploadingFiles.length > 0 && (
      <UploadFilesToast localIds={uploadingFiles.map((f) => f.id)} />
    )}
    <AsyncBoundary
      isError={isError}
      isLoading={isPending}
      data={data}
      LoadingComponent={<LoadingState />}
      ErrorComponent={<ErrorState />}
      EmptyComponent={<EmptyState />}
    >
      {(data) => {
        const isEmpty = data.files.length === 0 && data.folders.length === 0;
        return (
          <>
            <EmptyState className={isEmpty ? "" : "hidden"} />
            {!isEmpty && (
              <div
                ref={selectableRef}
                className="border h-[calc(100vh-95px)] bg-card rounded-md relative overflow-hidden flex flex-col"
              >
                <div className="border-b bg-card relative z-20">
                  <Table classNameFather="border-none rounded-none overflow-visible">
                    <TableHeader>
                      <TableRow>
                        <TableHead className="max-w-[150px]">
                          <span className="flex items-center gap-2 text-sm text-foreground ">
                            <File className="size-4" />
                            Nombre
                          </span>
                        </TableHead>
                        <TableHead className="w-[100px] text-sm text-foreground">
                          <span className="flex items-center gap-2">
                            <HardDrive className="size-4" />
                            Tamaño
                          </span>
                        </TableHead>
                        <TableHead className="w-[200px] text-sm text-foreground">
                          <span className="flex items-center gap-2">
                            <History className="size-4" />
                            Fecha de creación
                          </span>
                        </TableHead>

                        <TableHead className="w-[50px]">
                          <span className="flex items-center gap-2 justify-center">
                            <Menu className="size-4" />
                          </span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                  </Table>
                </div>
                <ScrollArea className="flex-1 min-h-0 relative z-20">
                  <Table classNameFather="border-none rounded-none overflow-visible">
                    <TableBody className="border-none relative z-30">
                      {data.files.map((file, idx) => (
                        <FileRow key={idx} file={file} />
                      ))}
                      {data.folders.map((document, idx) => (
                        <FolderRow key={idx} folder={document} />
                      ))}
                    </TableBody>
                  </Table>
                  <ContextOptions className="absolute top-0 left-0 z-[20] w-full h-full [&>button]:pointer-events-auto" />
                </ScrollArea>
                <DragSelection />
              </div>
            )}
          </>
        );
      }}
    </AsyncBoundary>
    </>
  );
};
