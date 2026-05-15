import { useQuery } from "@tanstack/react-query";
import { explorerCases } from "../../services";
import {
  AsyncBoundary,
  PaginationController,
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  DropdownMenu,
  DropdownMenuTrigger,
  Button,
  DropdownMenuContent,
  DropdownMenuItem,
} from "arxatec-ui";
import {
  LoadingState,
  ErrorState,
  EmptyState,
  TakeCaseDialog,
  PreviewCaseSheet,
} from "../";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { useState } from "react";
import { Filters } from "../filters";
import { useDebounce } from "@/hooks";
import {
  CalendarDays,
  EllipsisVertical,
  EyeIcon,
  FileTextIcon,
} from "lucide-react";
import type { CasePublic } from "../../types";

export const TableCases = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [caseSelect, setCaseSelect] = useState<CasePublic>();
  const debouncedSearch = useDebounce(search, 500);
  const { data, isPending, isError } = useQuery({
    queryKey: ["cases", page, debouncedSearch],
    queryFn: () => explorerCases(page, debouncedSearch),
  });

  return (
    <div className="h-full grid grid-rows-[auto_1fr]">
      <Filters search={search} setSearch={setSearch} />
      <AsyncBoundary
        isLoading={isPending}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState />}
        EmptyComponent={<EmptyState />}
        isError={isError}
        data={data?.cases ?? []}
      >
        {(cases) => (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 h-fit">
              {cases?.map((caso: CasePublic) => {
                return (
                  <ContextMenu key={caso.id}>
                    <ContextMenuTrigger asChild>
                      <div
                        className="bg-card border border-border rounded-md p-3 hover:shadow-lg hover:border-muted-foreground/30 transition-all duration-200 cursor-pointer flex items-start justify-between gap-4 "
                        onClick={() => {
                          setIsPreviewOpen(true);
                          setCaseSelect(caso);
                        }}
                      >
                        <div className="w-full overflow-hidden">
                          <h2 className="text-sm font-medium text-foreground">
                            {caso.title}
                          </h2>
                          <div className="w-full overflow-hidden ">
                            <p className="text-sm text-muted-foreground text-ellipsis truncate w-full text-overflow-ellipsis line-clamp-1">
                              {caso.description}
                            </p>
                            <span className="text-sm text-muted-foreground flex items-center gap-2 mt-6">
                              <CalendarDays className="size-4" />
                              <p>
                                {formatDate(
                                  caso.created_at,
                                  "dd 'de' MMMM 'del' yyyy",
                                  {
                                    locale: es,
                                  }
                                )}
                              </p>
                            </span>
                          </div>
                        </div>
                        <div>
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              asChild
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                            >
                              <Button
                                variant="secondary"
                                size="icon"
                                className="flex mx-auto size-7"
                              >
                                <EllipsisVertical className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setIsPreviewOpen(true);
                                  setCaseSelect(caso);
                                }}
                              >
                                <EyeIcon className="w-4 h-4" />
                                <span>Vista previa del caso</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpen(true);
                                  setCaseSelect(caso);
                                }}
                              >
                                <FileTextIcon className="w-4 h-4" />
                                <span>Tomar caso</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </ContextMenuTrigger>
                    <ContextMenuContent className="w-64">
                      <ContextMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsPreviewOpen(true);
                          setCaseSelect(caso);
                        }}
                      >
                        <EyeIcon className="w-4 h-4" />
                        <span>Vista previa del caso</span>
                      </ContextMenuItem>
                      <ContextMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpen(true);
                          setCaseSelect(caso);
                        }}
                      >
                        <FileTextIcon className="w-4 h-4" />
                        <span>Tomar caso</span>
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenu>
                );
              })}
            </div>
            <div className="mt-4">
              <PaginationController
                setPage={setPage}
                pagination={
                  data?.pagination ?? {
                    page: 1,
                    limit: 20,
                    total: 0,
                    total_pages: 1,
                  }
                }
              />
            </div>
          </>
        )}
      </AsyncBoundary>

      <TakeCaseDialog
        open={open}
        setOpen={setOpen}
        titleCase={caseSelect?.title || ""}
        id={caseSelect?.id || ""}
      />
      <PreviewCaseSheet
        id={caseSelect?.id || ""}
        open={isPreviewOpen}
        setOpen={setIsPreviewOpen}
      />
    </div>
  );
};
