import { Badge, Button } from "arxatec-ui";
import { Loader2 } from "lucide-react";
import type { Plan, PricingPeriod } from "../../types";

interface PlanCardProps {
  plan: Plan;
  pricingPeriod: PricingPeriod;
  isHighlighted?: boolean;
  onSelect?: (plan: Plan) => void;
  isLoading?: boolean;
}

export function PlanCard({
  plan,
  pricingPeriod,
  isHighlighted = false,
  onSelect,
  isLoading,
}: PlanCardProps) {
  const isYearly = pricingPeriod === "yearly";
  const monthlyPrice = Number(plan.priceMonthly);
  const yearlyMonthlyPrice = Number(plan.priceYearly);

  const yearlyTotalPrice = Math.round(yearlyMonthlyPrice * 12);

  const displayPrice = isYearly ? yearlyMonthlyPrice : monthlyPrice;
  const periodText = isYearly ? "por mes" : "por mes";
  const showDiscount = isYearly && plan.yearlyDiscountPercentage;

  return (
    <div className={`bg-card border p-4 rounded-md border-border`}>
      <div className="flex items-start justify-between">
        <h2 className="text-lg tracking-tight flex items-center">
          {plan.name}

          <span className="text-base ml-2 text-muted-foreground">
            {isHighlighted && "Recomendado"}
          </span>
        </h2>
        {showDiscount && (
          <Badge variant="secondary" className="text-xs">
            {plan.yearlyDiscountPercentage}% descuento
          </Badge>
        )}
      </div>
      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
        {plan.description}
      </p>
      <div className="mt-6 h-[40px]">
        {plan.id === "corporate" ? (
          <div className="flex items-end gap-2">
            <h2 className="text-4xl font-medium tracking-tighter flex">
              <span className="font-normal">Custom</span>
            </h2>
          </div>
        ) : (
          <>
            <div className="flex items-end gap-2">
              <h2 className="text-4xl font-medium tracking-tighter flex">
                <span className="font-normal tracking-normal h-full text-3xl">
                  S/
                </span>
                <span className="font-normal">{displayPrice}</span>
              </h2>
              <p className="text-sm text-muted-foreground">{periodText}</p>
            </div>
            {isYearly && (
              <p className="text-xs text-muted-foreground">
                s/ {yearlyTotalPrice.toFixed(2)} pagados anualmente
              </p>
            )}
          </>
        )}
      </div>
      <Button
        size="sm"
        className="w-full mt-8 flex items-center justify-center gap-2"
        variant={isHighlighted ? "default" : "secondary"}
        onClick={() => onSelect?.(plan)}
        disabled={isLoading}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{plan.buttonText}</span>
      </Button>
    </div>
  );
}
