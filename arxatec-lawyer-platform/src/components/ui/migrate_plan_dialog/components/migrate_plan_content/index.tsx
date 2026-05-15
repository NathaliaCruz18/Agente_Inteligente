import {
  Badge,
  Button,
  DialogHeader,
  DialogTitle,
  Separator,
  StatusMessage,
} from "arxatec-ui";
import { CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import type { Plan } from "@/modules/billing/features/view_plans/types";
import { PLAN_HIGHLIGHTS } from "../../constants";

interface Props {
  copy: { subtitle: string; featureLabel: string };
  recommendedPlan: Plan | undefined;
  onChoosePlan: () => void;
  isPending: boolean;
}

export function MigratePlanContent({
  copy,
  recommendedPlan,
  onChoosePlan,
  isPending,
}: Props) {
  return (
    <>
      <DialogHeader className="gap-1 px-4!">
        <p className="text-sm text-muted-foreground">{copy.subtitle}</p>
        <DialogTitle className="text-lg font-normal leading-snug">
          Actualiza a{" "}
          <span className="font-medium">
            {recommendedPlan?.name ?? "Professional"}
          </span>{" "}
          para tener {copy.featureLabel}
        </DialogTitle>
      </DialogHeader>

      <Separator />

      <div className="px-4!">
        <div className="rounded-md border bg-card overflow-hidden">
          {!recommendedPlan ? (
            <div className="p-4">
              <StatusMessage
                title="Plan no disponible"
                description="No hay un plan recomendado en este momento. Usa «Comparar todos los planes» para ver opciones."
                icon={CreditCard}
                size="sm"
              />
            </div>
          ) : (
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm">{recommendedPlan.name}</p>
                    <Badge variant="secondary" className="text-xs shrink-0">
                      Popular
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                    {recommendedPlan.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-end gap-1">
                <span className="text-sm text-muted-foreground leading-none mb-0.5">
                  S/
                </span>
                <span className="text-3xl font-medium tracking-tight leading-none">
                  {Number(recommendedPlan.priceMonthly)}
                </span>
                <span className="text-sm text-muted-foreground leading-none mb-0.5">
                  / mes
                </span>
              </div>

              {recommendedPlan.yearlyDiscountPercentage && (
                <p className="text-xs text-muted-foreground mt-1">
                  Ahorra {recommendedPlan.yearlyDiscountPercentage}% con el plan
                  anual
                </p>
              )}

              <Button
                size="sm"
                className="w-full mt-4"
                onClick={onChoosePlan}
                disabled={isPending}
              >
                {isPending && (
                  <Loader2 className="size-4 animate-spin shrink-0" />
                )}
                Elegir {recommendedPlan.name}
              </Button>

              <Separator className="my-4" />

              <div className="grid grid-cols-1 gap-2">
                {PLAN_HIGHLIGHTS.map((feature) => (
                  <div key={feature} className="flex items-center gap-2">
                    <CheckCircle2 className="size-3.5 text-primary shrink-0" />
                    <span className="text-xs text-muted-foreground">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
