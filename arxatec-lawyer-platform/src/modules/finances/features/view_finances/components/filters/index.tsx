import {
  Button,
  DateRangePicker,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "arxatec-ui";
import {
  FinanceExpenseCategory,
  FinanceExpenseCategoryIcon,
  FinanceExpenseCategoryLabel,
  FinanceIncomeCategory,
  FinanceIncomeCategoryIcon,
  FinanceIncomeCategoryLabel,
  FinancePaymentMethod,
  FinancePaymentMethodIcon,
  FinancePaymentMethodLabel,
  FinanceStatus,
  FinanceStatusIcon,
  FinanceStatusLabel,
  FinanceType,
} from "@/types/finances";
import { ArrowDown, ArrowUp, ListFilter, Search } from "lucide-react";
import type { FinanceFilters } from "../../types";

interface FiltersProps {
  filters: FinanceFilters;
  onFiltersChange: (filters: FinanceFilters) => void;
}

export const Filters = ({ filters, onFiltersChange }: FiltersProps) => {
  const updateFilter = <K extends keyof FinanceFilters>(
    key: K,
    value: FinanceFilters[K]
  ) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  return (
    <div className="w-full mb-2">
      <div className="w-full flex items-center gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            size="sm"
            placeholder="Buscar..."
            className="pl-9"
            value={filters.search ?? ""}
            onChange={(e) =>
              updateFilter("search", e.target.value || undefined)
            }
          />
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button size="sm" variant="outline" className="bg-card">
              <ListFilter className="size-4" />
              Filtrar
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-[min(450px,calc(100vw-2rem))] max-h-[80vh] overflow-y-auto p-0"
          >
            <div className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <DateRangePicker
                    startDate={filters.dateRange.startDate}
                    onStartDateChange={(startDate) =>
                      updateFilter("dateRange", {
                        ...filters.dateRange,
                        startDate,
                      })
                    }
                    label="Rango de fechas"
                    dueDate={filters.dateRange.dueDate}
                    onDueDateChange={(dueDate) =>
                      updateFilter("dateRange", {
                        ...filters.dateRange,
                        dueDate,
                      })
                    }
                  />
                </div>
                <div>
                  <Label className="block mb-2">Tipo</Label>
                  <Select
                    value={filters.type ?? "all"}
                    onValueChange={(value) => {
                      const newType =
                        value === "all" ? undefined : (value as FinanceType);
                      onFiltersChange({
                        ...filters,
                        type: newType,
                        category: undefined,
                      });
                    }}
                  >
                    <SelectTrigger size="sm" className="w-full">
                      <SelectValue placeholder="Filtrar por tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value={FinanceType.EXPENSE}>
                          <span className="flex items-center gap-2">
                            <ArrowDown className="size-4" />
                            Gasto
                          </span>
                        </SelectItem>
                        <SelectItem value={FinanceType.INCOME}>
                          <span className="flex items-center gap-2">
                            <ArrowUp className="size-4" />
                            Ingreso
                          </span>
                        </SelectItem>
                        <SelectItem value="all">Todos</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                {filters.type && (
                  <div>
                    <Label className="block mb-2">Categoría</Label>
                    <Select
                      value={filters.category ?? "all"}
                      onValueChange={(value) =>
                        updateFilter(
                          "category",
                          value === "all" ? undefined : value
                        )
                      }
                    >
                      <SelectTrigger size="sm" className="w-full">
                        <SelectValue placeholder="Filtrar por categoría" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {filters.type === FinanceType.EXPENSE &&
                            Object.values(FinanceExpenseCategory).map(
                              (category) => {
                                const Icon =
                                  FinanceExpenseCategoryIcon[category];
                                const label =
                                  FinanceExpenseCategoryLabel[category];
                                return (
                                  <SelectItem key={category} value={category}>
                                    <span className="flex items-center gap-2">
                                      {Icon ? (
                                        <Icon className="size-4" />
                                      ) : null}
                                      {label}
                                    </span>
                                  </SelectItem>
                                );
                              }
                            )}
                          {filters.type === FinanceType.INCOME &&
                            Object.values(FinanceIncomeCategory).map(
                              (category) => {
                                const Icon =
                                  FinanceIncomeCategoryIcon[category];
                                const label =
                                  FinanceIncomeCategoryLabel[category];
                                return (
                                  <SelectItem key={category} value={category}>
                                    <span className="flex items-center gap-2">
                                      {Icon ? (
                                        <Icon className="size-4" />
                                      ) : null}
                                      {label}
                                    </span>
                                  </SelectItem>
                                );
                              }
                            )}

                          <SelectItem value="all">Todas</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div>
                  <Label className="block mb-2">Estado</Label>
                  <Select
                    value={filters.status ?? "all"}
                    onValueChange={(value) =>
                      updateFilter(
                        "status",
                        value === "all" ? undefined : value
                      )
                    }
                  >
                    <SelectTrigger size="sm" className="w-full">
                      <SelectValue placeholder="Filtrar por estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {Object.values(FinanceStatus).map((status) => {
                          const Icon = FinanceStatusIcon[status];
                          const label = FinanceStatusLabel[status];
                          return (
                            <SelectItem key={status} value={status}>
                              <span className="flex items-center gap-2">
                                {Icon ? <Icon className="size-4" /> : null}
                                {label}
                              </span>
                            </SelectItem>
                          );
                        })}
                        <SelectItem value="all">Todos</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="block mb-2">Método de pago</Label>
                  <Select
                    value={filters.paymentMethod ?? "all"}
                    onValueChange={(value) =>
                      updateFilter(
                        "paymentMethod",
                        value === "all" ? undefined : value
                      )
                    }
                  >
                    <SelectTrigger size="sm" className="w-full">
                      <SelectValue placeholder="Filtrar por método de pago" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {Object.values(FinancePaymentMethod).map((method) => {
                          const Icon = FinancePaymentMethodIcon[method];
                          const label = FinancePaymentMethodLabel[method];
                          return (
                            <SelectItem key={method} value={method}>
                              <span className="flex items-center gap-2">
                                {Icon ? <Icon className="size-4" /> : null}
                                {label}
                              </span>
                            </SelectItem>
                          );
                        })}

                        <SelectItem value="all">Todos</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};
