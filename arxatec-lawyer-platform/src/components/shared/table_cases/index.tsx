import {
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  AsyncBoundary,
  Badge,
  PaginationController,
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  DropdownMenu,
  DropdownMenuTrigger,
  Button,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "arxatec-ui";
import { useQuery } from "@tanstack/react-query";
import { getCases } from "./services";
import {
  CaseCategoryIcon,
  CaseCategoryLabel,
  CaseStatusColors,
  CaseStatusLabel,
  CaseUrgencyColors,
  CaseUrgencyLabel,
  type Case,
} from "@/types";
import {
  LoadingState,
  ErrorState,
  EmptyState,
  Filters,
} from "./components";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { useEffect, useRef, useState } from "react";
import { useDebounce, useMixpanel } from "@/hooks";
import {
  ArchiveIcon,
  CalendarDaysIcon,
  CircleCheckIcon,
  Ellipsis,
  EyeIcon,
  FileTextIcon,
  Hash,
  Menu,
  PencilIcon,
  TagIcon,
  Trash2,
  TriangleAlertIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { RouteHelpers } from "@/routes/routes";
import { toast } from "sonner";
import { cn } from "@/utilities";
import { useCaseParams } from "@/modules/cases/hooks";
import { useArchiveCase } from "@/modules/cases/features/view_cases/hooks";
import { DeleteCaseDialog } from "@/modules/cases/features/view_cases/components";

interface Props {
  contact_id?: string;
  className?: string;
}
export const TableCases: React.FC<Props> = ({ contact_id, className }) => {
  const { workspaceId, archivedCasesOnly } = useCaseParams();
  const navigate = useNavigate();
  const { track } = useMixpanel();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [urgency, setUrgency] = useState<string | undefined>(undefined);
  const [caseIdPendingDelete, setCaseIdPendingDelete] = useState<
    string | null
  >(null);
  const filtersMountedRef = useRef(false);

  const { mutateAsync: archiveMut } = useArchiveCase();

  useEffect(() => {
    setPage(1);
  }, [archivedCasesOnly]);

  useEffect(() => {
    if (!filtersMountedRef.current) {
      filtersMountedRef.current = true;
      return;
    }
    if (!debouncedSearch && !category && !status && !urgency) return;
    track('cases_filtered', {
      search: debouncedSearch || undefined,
      category: category || undefined,
      status: status || undefined,
      urgency: urgency || undefined,
    });
  }, [debouncedSearch, category, status, urgency, track]);

  const { data, isPending, isError, error } = useQuery({
    queryKey: [
      "cases",
      workspaceId,
      page,
      debouncedSearch,
      category,
      status,
      urgency,
      contact_id,
      archivedCasesOnly,
    ],
    queryFn: () =>
      getCases(
        workspaceId!,
        page,
        debouncedSearch,
        category,
        status,
        urgency,
        contact_id,
        archivedCasesOnly,
      ),
  });

  const handleViewCase = (id: string) => {
    track('case_detail_opened', { case_id: id });
    navigate(RouteHelpers.viewCase(workspaceId!, id));
  };

  const handleArchiveCase = async (id: string) => {
    track('case_archived', { case_id: id });
    toast.promise(archiveMut(id), {
      loading: "Archivando caso...",
      success: "Caso archivado correctamente.",
      error: (err: unknown) =>
        err instanceof Error ? err.message : "No se pudo archivar el caso.",
    });
  };

  const handleUpdate = (id: string) => {
    navigate(RouteHelpers.updateCase(workspaceId!, id));
  };

  const rowShowsDelete = (caso: Case) =>
    archivedCasesOnly === true || caso.archived === true;

  return (
    <div
      className={cn("h-full grid grid-rows-[auto_1fr] items-start", className)}
    >
      {caseIdPendingDelete ? (
        <DeleteCaseDialog
          caseId={caseIdPendingDelete}
          open
          onOpenChange={(open) => {
            if (!open) {
              setCaseIdPendingDelete(null);
            }
          }}
        />
      ) : null}
      <Filters
        search={search}
        setSearch={setSearch}
        category={category}
        setCategory={setCategory}
        status={status}
        setStatus={setStatus}
        urgency={urgency}
        setUrgency={setUrgency}
      />
      <AsyncBoundary
        isLoading={isPending}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState error={error?.message} />}
        EmptyComponent={<EmptyState />}
        isError={isError}
        data={data?.cases ?? []}
      >
        {(cases) => (
          <>
            <div className="w-full min-w-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[150px]">
                      <span className="flex items-center gap-2">
                        <Hash className="size-4 text-muted-foreground" />
                        Número de caso
                      </span>
                    </TableHead>
                    <TableHead>
                      <span className="flex items-center gap-2">
                        <FileTextIcon className="size-4 text-muted-foreground" />
                        Título del caso
                      </span>
                    </TableHead>
                    <TableHead className="w-[150px]">
                      <span className="flex items-center gap-2">
                        <TagIcon className="size-4 text-muted-foreground" />
                        Categoría
                      </span>
                    </TableHead>
                    <TableHead className="w-[120px]">
                      <span className="flex items-center gap-2">
                        <CircleCheckIcon className="size-4 text-muted-foreground" />
                        Estado
                      </span>
                    </TableHead>
                    <TableHead className="w-[100px]">
                      <span className="flex items-center gap-2">
                        <TriangleAlertIcon className="size-4 text-muted-foreground" />
                        Urgencia
                      </span>
                    </TableHead>

                    <TableHead className="w-[180px]">
                      <span className="flex items-center gap-2">
                        <CalendarDaysIcon className="size-4 text-muted-foreground" />
                        Fecha de creación
                      </span>
                    </TableHead>
                    <TableHead className="w-[50px] justify-center flex items-center">
                      <Menu className="size-4 text-muted-foreground" />
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cases?.map((caso: Case) => {
                    const Icon = CaseCategoryIcon[caso.category];
                    const showDelete = rowShowsDelete(caso);
                    return (
                      <ContextMenu key={caso.id}>
                        <ContextMenuTrigger asChild>
                          <TableRow
                            key={caso.id}
                            onClick={() => handleViewCase(caso.id)}
                            className="cursor-pointer"
                          >
                            <TableCell className="w-[150px] uppercase">
                              #{caso.id.slice(0, 8)}
                            </TableCell>
                            <TableCell>{caso.title}</TableCell>
                            <TableCell className="w-[150px]">
                              <Badge
                                variant="secondary"
                                className="w-full py-1"
                              >
                                <span className="flex items-center gap-2">
                                  <Icon className="size-4" />
                                  {CaseCategoryLabel[caso.category]}
                                </span>
                              </Badge>
                            </TableCell>
                            <TableCell className="w-[120px] ">
                              <Badge
                                variant="secondary"
                                className={cn(
                                  CaseStatusColors[caso.status].background,
                                  CaseStatusColors[caso.status].foreground,
                                  "w-full py-1",
                                )}
                              >
                                {CaseStatusLabel[caso.status]}
                              </Badge>
                            </TableCell>
                            <TableCell className="w-[100px] ">
                              <Badge
                                variant="secondary"
                                className={cn(
                                  CaseUrgencyColors[caso.urgency].background,
                                  CaseUrgencyColors[caso.urgency].foreground,
                                  "w-full py-1",
                                )}
                              >
                                {CaseUrgencyLabel[caso.urgency]}
                              </Badge>
                            </TableCell>

                            <TableCell className="w-[180px]">
                              {formatDate(
                                caso.created_at,
                                "dd 'de' MMMM 'del' yyyy",
                                {
                                  locale: es,
                                },
                              )}
                            </TableCell>

                            <TableCell className="w-[50px]">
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
                                    <Ellipsis className="size-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={() => handleViewCase(caso.id)}
                                  >
                                    <EyeIcon className="w-4 h-4" />
                                    <span>Ver detalle del caso</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleUpdate(caso.id)}
                                  >
                                    <PencilIcon className="w-4 h-4" />
                                    <span>Editar caso</span>
                                  </DropdownMenuItem>
                                  {!showDelete ? (
                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleArchiveCase(caso.id)
                                      }
                                    >
                                      <ArchiveIcon className="w-4 h-4" />
                                      <span>Archivar caso</span>
                                    </DropdownMenuItem>
                                  ) : null}
                                  {showDelete ? (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem
                                        variant="destructive"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setCaseIdPendingDelete(caso.id);
                                        }}
                                      >
                                        <Trash2 className="w-4 h-4" />
                                        <span>Eliminar caso</span>
                                      </DropdownMenuItem>
                                    </>
                                  ) : null}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        </ContextMenuTrigger>
                        <ContextMenuContent>
                          <ContextMenuItem
                            onClick={() => handleViewCase(caso.id)}
                          >
                            <EyeIcon className="w-4 h-4" />
                            <span>Ver detalle del caso</span>
                          </ContextMenuItem>
                          <ContextMenuItem
                            onClick={() => handleUpdate(caso.id)}
                          >
                            <PencilIcon className="w-4 h-4" />
                            <span>Editar caso</span>
                          </ContextMenuItem>
                          {!showDelete ? (
                            <>
                              <ContextMenuSeparator />
                              <ContextMenuItem
                                onClick={() =>
                                  handleArchiveCase(caso.id)
                                }
                              >
                                <ArchiveIcon className="w-4 h-4" />
                                <span>Archivar caso</span>
                              </ContextMenuItem>
                            </>
                          ) : null}
                          {showDelete ? (
                            <>
                              <ContextMenuSeparator />
                              <ContextMenuItem
                                variant="destructive"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setCaseIdPendingDelete(caso.id);
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                                <span>Eliminar caso</span>
                              </ContextMenuItem>
                            </>
                          ) : null}
                        </ContextMenuContent>
                      </ContextMenu>
                    );
                  })}
                </TableBody>
              </Table>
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
    </div>
  );
};
