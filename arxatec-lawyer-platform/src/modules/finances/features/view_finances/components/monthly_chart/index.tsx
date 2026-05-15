import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "arxatec-ui";
import { getAllFinances } from "../../services";
import { useQuery } from "@tanstack/react-query";
import { FinanceType } from "@/types";
import type { FinanceFilters } from "../../types";
import { useMemo } from "react";
import { useFinancesParams } from "@/modules/finances/hooks";

interface MonthlyChartProps {
  filters: FinanceFilters;
  caseId?: string;
}

const chartConfig = {
  ingresos: {
    label: "Ingresos",
    color: "var(--color-finance-type-income-foreground)",
  },
  gastos: {
    label: "Gastos",
    color: "var(--color-finance-type-expense-foreground)",
  },
} satisfies ChartConfig;

export const MonthlyChart = ({ filters, caseId }: MonthlyChartProps) => {
  const { workspaceId } = useFinancesParams();
  const { data: finances, isPending } = useQuery({
    queryKey: [
      "finances-all",
      filters.search,
      filters.type,
      filters.category,
      filters.paymentMethod,
      filters.status,
      filters.dateRange,
      caseId,
    ],
    queryFn: async () =>
      getAllFinances(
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

  const chartData = useMemo(() => {
    // Generar los últimos 24 meses
    const last24Months: Array<{
      monthKey: string;
      month: string;
      ingresos: number;
      gastos: number;
    }> = [];

    const today = new Date();
    for (let i = 23; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;
      const monthLabel = `${String(date.getMonth() + 1).padStart(
        2,
        "0"
      )}/${String(date.getFullYear()).slice(-2)}`;

      last24Months.push({
        monthKey,
        month: monthLabel,
        ingresos: 0,
        gastos: 0,
      });
    }

    // Si no hay datos, retornar los últimos 24 meses con valores en 0
    if (!finances || finances.length === 0) {
      return last24Months.map((item) => ({
        month: item.month,
        ingresos: 0,
        gastos: 0,
      }));
    }

    // Agrupar datos por mes
    const monthlyData: Record<string, { ingresos: number; gastos: number }> =
      {};

    finances.forEach((finance) => {
      const date = new Date(finance.date);
      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { ingresos: 0, gastos: 0 };
      }

      if (finance.type === FinanceType.INCOME) {
        monthlyData[monthKey].ingresos += finance.amount;
      } else {
        monthlyData[monthKey].gastos += finance.amount;
      }
    });

    // Combinar los últimos 24 meses con los datos reales
    return last24Months.map((item) => {
      const data = monthlyData[item.monthKey] || { ingresos: 0, gastos: 0 };
      return {
        month: item.month,
        ingresos: Number(data.ingresos.toFixed(2)),
        gastos: Number(data.gastos.toFixed(2)),
      };
    });
  }, [finances]);

  if (isPending) return null;

  if (!chartData || chartData.length === 0) return null;

  return (
    <div className="mb-2 bg-card border rounded-md">
      <ChartContainer config={chartConfig} className="h-[300px] w-full">
        <BarChart
          accessibilityLayer
          data={chartData}
          margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="4 4 4" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} textAnchor="middle" />
          <YAxis
            tick={{ fontSize: 12 }}
            width={0}
            tickFormatter={(value) => `s/ ${value.toLocaleString()}`}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value, name) => [
                  `s/ ${Number(value).toLocaleString("es-PE", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`,
                  name === "ingresos" ? "Ingresos" : "Gastos",
                ]}
              />
            }
          />
          <Bar
            dataKey="ingresos"
            fill="var(--color-finance-type-income-foreground)"
            radius={[4, 4, 0, 0]}
            name="ingresos"
          />
          <Bar
            dataKey="gastos"
            fill="var(--color-finance-type-expense-foreground)"
            radius={[4, 4, 0, 0]}
            name="gastos"
          />
        </BarChart>
      </ChartContainer>
    </div>
  );
};
