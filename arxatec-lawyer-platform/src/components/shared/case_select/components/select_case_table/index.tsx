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
  RadioGroup,
  RadioGroupItem,
} from "arxatec-ui";
import { useQuery } from "@tanstack/react-query";
import { getCases } from "../../services";
import {
  CaseCategoryIcon,
  CaseCategoryLabel,
  CaseStatusColors,
  CaseStatusLabel,
  CaseUrgencyColors,
  CaseUrgencyLabel,
  type Case,
} from "@/types";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { useState } from "react";
import { useDebounce } from "@/hooks";
import {
  CalendarDaysIcon,
  CircleCheckIcon,
  FileTextIcon,
  Hash,
  TagIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { cn } from "@/utilities";
import { LoadingState, ErrorState, Filters, EmptyState } from "..";
import { useWorkspace } from "@/hooks";

interface Props {
  setOpenSheet: (open: boolean) => void;
  onSelectCase: (caseId: string | null, caseData: Case | null) => void;
  defaultValue?: string | null;
}
export const SelectCaseTable: React.FC<Props> = ({
  setOpenSheet,
  onSelectCase,
  defaultValue,
}) => {
  const { workspaceId } = useWorkspace();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [urgency, setUrgency] = useState<string | undefined>(undefined);
  const [caseSelected, setCaseSelected] = useState<string | null>(
    defaultValue ?? null
  );

  const { data, isPending, isError, error } = useQuery({
    queryKey: [
      "cases",
      workspaceId,
      page,
      debouncedSearch,
      category,
      status,
      urgency,
    ],
    queryFn: () =>
      getCases(workspaceId!, page, debouncedSearch, category, status, urgency),
  });

  const handleSelect = (caso: Case) => {
    if (caseSelected === caso.id) {
      // If the case is already selected, deselect it
      setCaseSelected(null);
      onSelectCase(null, null);
    } else {
      // If not selected, select it
      setCaseSelected(caso.id);
      onSelectCase(caso.id, caso);
      setOpenSheet(false);
    }
  };

  return (
    <div className="grid grid-rows-[auto_1fr] grid-cols-1 h-full p-4 min-h-[calc(100vh-2.5rem)] w-full">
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
          <RadioGroup value={caseSelected} className="flex flex-col gap-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <span className="flex items-center gap-2"></span>
                  </TableHead>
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
                </TableRow>
              </TableHeader>
              <TableBody>
                {cases?.map((caso: Case) => {
                  const Icon = CaseCategoryIcon[caso.category];
                  return (
                    <TableRow
                      key={caso.id}
                      className={cn(
                        "cursor-pointer",
                        caseSelected === caso.id &&
                          "bg-selector-background text-selector-foreground hover:bg-selector-background"
                      )}
                      onClick={() => handleSelect(caso)}
                    >
                      <TableCell className="w-[50px] ">
                        <div className="w-full h-full flex items-center justify-center ">
                          <RadioGroupItem
                            value={caso.id}
                            id={`option-${caso.id}`}
                          />
                        </div>
                      </TableCell>
                      <TableCell
                        className={cn(
                          "w-[150px] uppercase",
                          caseSelected === caso.id && "text-selector-foreground"
                        )}
                      >
                        #{caso.id.slice(0, 8)}
                      </TableCell>
                      <TableCell
                        className={cn(
                          caseSelected === caso.id && "text-selector-foreground"
                        )}
                      >
                        {caso.title}
                      </TableCell>
                      <TableCell className="w-[150px]">
                        <Badge variant="secondary" className="w-full py-1">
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
                            "w-full py-1"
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
                            "w-full py-1"
                          )}
                        >
                          {CaseUrgencyLabel[caso.urgency]}
                        </Badge>
                      </TableCell>

                      <TableCell
                        className={cn(
                          "w-[180px]",
                          caseSelected === caso.id && "text-selector-foreground"
                        )}
                      >
                        {formatDate(
                          caso.created_at,
                          "dd 'de' MMMM 'del' yyyy",
                          {
                            locale: es,
                          }
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            <div>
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
          </RadioGroup>
        )}
      </AsyncBoundary>
    </div>
  );
};
