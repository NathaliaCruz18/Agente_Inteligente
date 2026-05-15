import {
  AsyncBoundary,
  PaginationController,
  Skeleton,
  StatusMessage,
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "arxatec-ui";

import { getFinanceStats, getFinanceSummary } from "../../services";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Banknote,
  BanknoteIcon,
  BanknoteXIcon,
  ChartColumn,
  Currency,
  FileText,
  Menu,
  Tag,
  Wallet,
} from "lucide-react";
import {
  Filters,
  MonthlyChart,
  StatCards,
  TableRowExpense,
  TableRowIncome,
} from "..";
import { FinanceType } from "@/types";
import type { FinanceFilters } from "../../types";
import { useFinancesParams } from "@/modules/finances/hooks";

const ErrorState = () => (
  <StatusMessage
    title="Sucedio un error al obtener tus finanzas"
    description="Intentalo otra vez si el error persiste, por favor, contacta con soporte."
    icon={BanknoteXIcon}
    classNameCard="w-full h-full flex-col items-center justify-center"
    classNameIconCard="mx-auto"
    classNameDescription="text-center w-full"
    classNameTitle="text-center w-full"
  />
);

const EmptyState = () => (
  <StatusMessage
    title="No se encontraron finanzas"
    description="No hay datos para mostrar con los filtros seleccionados, puedes registrar un nuevo gasto o ingreso en la parte superior."
    icon={BanknoteIcon}
    color="white"
    classNameCard="w-full h-full flex-col items-center justify-center"
    classNameIconCard="mx-auto"
    classNameDescription="text-center w-full"
    classNameTitle="text-center w-full"
  />
);

const LoadingState = () => <Skeleton className="h-full w-full rounded-md" />;

interface Props {
  caseId?: string;
}

export const TableSummary = ({ caseId }: Props) => {
  const { workspaceId } = useFinancesParams();
  const [filters, setFilters] = useState<FinanceFilters>({
    search: undefined,
    type: undefined,
    category: undefined,
    paymentMethod: undefined,
    status: undefined,
    dateRange: {
      startDate: undefined,
      dueDate: undefined,
    },
  });

  const [page, setPage] = useState(1);

  const { data, isError, isPending } = useQuery({
    queryKey: [
      "finances-summary",
      page,
      filters.search,
      filters.type,
      filters.category,
      filters.paymentMethod,
      filters.status,
      filters.dateRange,
    ],
    queryFn: async () =>
      getFinanceSummary(
        workspaceId!,
        page,
        filters.search,
        filters.type,
        filters.category,
        filters.status,
        filters.paymentMethod,
        filters.dateRange.startDate?.toISOString(),
        filters.dateRange.dueDate?.toISOString(),
        caseId
      ),
  });

  const { data: stats } = useQuery({
    queryKey: [
      "finances-stats",
      filters.search,
      filters.type,
      filters.category,
      filters.paymentMethod,
      filters.status,
      filters.dateRange,
    ],
    queryFn: async () =>
      getFinanceStats(
        workspaceId!,
        filters.search,
        filters.type,
        filters.category,
        filters.status,
        filters.paymentMethod,
        filters.dateRange.startDate?.toISOString(),
        filters.dateRange.dueDate?.toISOString(),
        caseId
      ),
  });

  return (
    <div className="h-full grid grid-rows-[auto_auto_auto_1fr]">
      <Filters filters={filters} onFiltersChange={setFilters} />
      <StatCards stats={stats} />
      <MonthlyChart filters={filters} caseId={caseId} />
      <AsyncBoundary
        isError={isError}
        isLoading={isPending}
        data={data?.items}
        ErrorComponent={<ErrorState />}
        LoadingComponent={<LoadingState />}
        EmptyComponent={<EmptyState />}
      >
        {(finances) => (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[150px]">
                    <span className="flex items-center gap-2">
                      <Banknote className="size-4" />
                      Cantidad
                    </span>
                  </TableHead>
                  <TableHead className="w-[150px]">
                    <span className="flex items-center gap-2">
                      <Currency className="size-4" />
                      Tipo
                    </span>
                  </TableHead>
                  <TableHead className="w-[150px]">
                    <span className="flex items-center gap-2">
                      <ChartColumn className="size-4" />
                      Estado
                    </span>
                  </TableHead>
                  <TableHead className="w-[200px]">
                    <span className="flex items-center gap-2">
                      <Tag className="size-4" />
                      Categoría
                    </span>
                  </TableHead>
                  <TableHead className="w-[200px]">
                    <span className="flex items-center gap-2">
                      <Wallet className="size-4" />
                      Método de pago
                    </span>
                  </TableHead>
                  <TableHead>
                    <span className="flex items-center gap-2">
                      <FileText className="size-4" />
                      Descripción
                    </span>
                  </TableHead>
                  <TableHead className="w-[50px]">
                    <span className="flex items-center gap-2 justify-center">
                      <Menu className="size-4 text-muted-foreground" />
                    </span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {finances.map((finance) => {
                  return finance.type === FinanceType.INCOME ? (
                    <TableRowIncome key={finance.id} finance={finance} />
                  ) : (
                    <TableRowExpense key={finance.id} finance={finance} />
                  );
                })}
              </TableBody>
            </Table>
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
