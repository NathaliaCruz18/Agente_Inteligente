import {
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableBody,
  AsyncBoundary,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbLink,
  BreadcrumbSeparator,
  Button,
} from "arxatec-ui";
import { Menu, HardDrive, File, History, FolderInput } from "lucide-react";
import React, { useEffect } from "react";
import {
  ErrorState,
  FileRow,
  FolderRow,
  LoadingState,
  EmptyState,
  AddNew,
  ContextOptions,
  SelectionBar,
} from "./components";
import { UploadFilesToast } from "@/modules/documents/features/view_documents/components";
import { useSelectionContainer } from "@air/react-drag-to-select";
import { useCaseDocumentsSelection } from "./context";
import { CaseDocumentsProvider, useCaseDocumentsContext } from "./context";
import { Link } from "react-router-dom";
import { RouteHelpers } from "@/routes/routes";
import { useCaseParams } from "@/modules/cases/hooks";

interface Props {
  folderId?: string;
}

const DocumentsContent: React.FC = () => {
  const {
    data,
    isPending,
    isError,
    folderId,
    breadcrumb,
    handleBreadcrumbClick,
    selectableRef,
    uploadingFiles,
  } = useCaseDocumentsContext();
  const { workspaceId } = useCaseParams();
  const { handleDragSelection, clearSelection } = useCaseDocumentsSelection();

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
      <div className="flex flex-col gap-4 mb-2">
        <div className="flex items-center justify-between gap-2 flex-wrap w-full md:w-auto">
          <Breadcrumb>
            <BreadcrumbList>
              {breadcrumb.map((item, index) => {
                const isLast = index === breadcrumb.length - 1;
                return (
                  <React.Fragment key={index}>
                    <BreadcrumbItem key={`item-${index}`}>
                      {isLast ? (
                        <BreadcrumbPage className="text-base font-normal">
                          {item.name}
                        </BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink
                          className="cursor-pointer text-base font-normal"
                          onClick={() => handleBreadcrumbClick(item.id, index)}
                        >
                          {item.name}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {!isLast && (
                      <BreadcrumbSeparator key={`separator-${index}`} />
                    )}
                  </React.Fragment>
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>
          <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
            <Link
              to={RouteHelpers.viewDocuments(workspaceId!)}
              className="w-full md:w-auto"
            >
              <Button variant="outline" size="sm" className="w-full md:w-auto">
                <FolderInput />
                Ir a documentos
              </Button>
            </Link>
            <AddNew id={folderId!} />
          </div>
        </div>
      </div>
      <AsyncBoundary
        isLoading={isPending}
        isError={isError}
        data={data}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState />}
        EmptyComponent={<EmptyState id={folderId!} />}
      >
        {(data) => {
          const isEmpty = data.files.length === 0 && data.folders.length === 0;
          return (
            <>
              <EmptyState id={folderId!} className={isEmpty ? "" : "hidden"} />
              {!isEmpty && (
                <>
                  <SelectionBar />
                  <div
                    ref={selectableRef}
                    className="border h-[calc(100vh-117px)] bg-card rounded-md relative overflow-hidden flex flex-col"
                  >
                    <ContextOptions id={folderId!}>
                      <div className="border-b bg-card relative z-20">
                        <Table classNameFather="border-none rounded-none overflow-visibl">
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
                          <TableBody>
                            {data.files.map((file, idx) => (
                              <FileRow key={idx} file={file} />
                            ))}
                            {data.folders.map((document, idx) => (
                              <FolderRow key={idx} folder={document} />
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </ContextOptions>
                    <DragSelection />
                  </div>
                </>
              )}
            </>
          );
        }}
      </AsyncBoundary>
      {uploadingFiles.length > 0 && (
        <UploadFilesToast localIds={uploadingFiles.map((f) => f.id)} />
      )}
    </>
  );
};

export const Documents: React.FC<Props> = ({ folderId }) => {
  return (
    <CaseDocumentsProvider initialFolderId={folderId!}>
      <DocumentsContent />
    </CaseDocumentsProvider>
  );
};
