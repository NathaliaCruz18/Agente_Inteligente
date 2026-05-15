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
import { LoadingState, ErrorState, EmptyState, FolderRow, FileRow } from "..";
import { File, Menu } from "lucide-react";
import { useSelection } from "../../hooks";
import { useEffect } from "react";
import { cn } from "@/utilities";

export const FileExplorer = () => {
  const { selectableRef, data, isPending, isError } = useViewFilesContext();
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
                className={cn(
                  "border bg-card rounded-md relative overflow-hidden flex flex-col",
                  "h-[calc(100vh-146px)]",
                  isPending && "animate-pulse"
                )}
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
                      {data.folders.map((folder) => (
                        <FolderRow key={folder.id} folder={folder} />
                      ))}
                      {data.files.map((file) => (
                        <FileRow key={file.id} file={file} />
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
                <DragSelection />
              </div>
            )}
          </>
        );
      }}
    </AsyncBoundary>
  );
};
