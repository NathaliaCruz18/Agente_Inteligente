import { Card, CardContent } from "arxatec-ui";
import { TrendingDown, TrendingUp, Wallet } from "lucide-react";
import type { FinanceStats } from "@/types";

interface StatCardsProps {
  stats?: FinanceStats;
}

export const StatCards = ({ stats }: StatCardsProps) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-PE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 mb-2">
      <Card className="p-0!">
        <CardContent className="p-4!">
          <div className="flex items-center gap-4 justify-between">
            <p className="text-sm text-muted-foreground">Ingresos</p>
            <TrendingUp className="size-4" />
          </div>
          <h2 className="text-4xl font-normal tracking-tighter">
            <span className="text-lg">s/</span>
            {stats ? formatCurrency(stats.total_income) : "0.00"}
          </h2>
        </CardContent>
      </Card>

      <Card className="p-0!">
        <CardContent className="p-4!">
          <div className="flex items-center gap-4 justify-between">
            <p className="text-sm text-muted-foreground">Gastos</p>
            <TrendingDown className="size-4" />
          </div>
          <h2 className="text-4xl font-normal tracking-tighter">
            <span className="text-lg">s/</span>
            {stats ? formatCurrency(stats.total_expenses) : "0.00"}
          </h2>
        </CardContent>
      </Card>

      <Card className="p-0!">
        <CardContent className="p-4!">
          <div className="flex items-center gap-4 justify-between">
            <p className="text-sm text-muted-foreground">Balance</p>
            <Wallet className="size-4" />
          </div>
          <h2 className="text-4xl font-normal tracking-tighter">
            <span className="text-lg">s/</span>
            {stats ? formatCurrency(stats.balance) : "0.00"}
          </h2>
        </CardContent>
      </Card>
    </div>
  );
};
