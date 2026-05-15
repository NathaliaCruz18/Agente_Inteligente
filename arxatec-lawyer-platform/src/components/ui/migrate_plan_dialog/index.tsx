import { useState } from "react";
import { AsyncBoundary, Button, Dialog, DialogContent } from "arxatec-ui";
import { useMigratePlanDialog } from "@/hooks";
import {
  useCheckout,
  useGetPlans,
} from "@/modules/billing/features/view_plans/hooks";
import {
  PLAN_CODES,
  type Plan,
} from "@/modules/billing/features/view_plans/types";
import { ViewPlansSheet } from "@/modules/billing/features/view_plans/components";
import {
  ErrorState,
  LoadingState,
  MigratePlanContent,
} from "./components";
import { REASON_COPY, DEFAULT_COPY } from "./constants";

export function MigratePlanDialog() {
  const { isOpen, reason, close } = useMigratePlanDialog();
  const [showPlansSheet, setShowPlansSheet] = useState(false);

  const { data: plans, isLoading, isError } = useGetPlans();
  const { mutate: checkout, isPending } = useCheckout();

  const copy = reason ? REASON_COPY[reason] : DEFAULT_COPY;

  const handleComparePlans = () => {
    close();
    setShowPlansSheet(true);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
        <DialogContent className="max-w-sm gap-3 px-0!">
          <AsyncBoundary<Plan[]>
            isLoading={isLoading}
            isError={isError}
            data={plans ?? []}
            LoadingComponent={<LoadingState />}
            ErrorComponent={<ErrorState copy={copy} />}
          >
            {(plansData) => {
              const recommendedPlan =
                plansData.find((p) => p.id === PLAN_CODES.PROFESSIONAL) ??
                plansData[1];

              const handleChoosePlan = () => {
                if (!recommendedPlan) return;

                if (recommendedPlan.id === PLAN_CODES.CORPORATE) {
                  window.open("https://wa.me/51912650822", "_blank");
                  return;
                }

                const priceId = recommendedPlan.priceMonthlyId;
                if (priceId) {
                  checkout(priceId, { onSuccess: close });
                }
              };

              return (
                <MigratePlanContent
                  copy={copy}
                  recommendedPlan={recommendedPlan}
                  onChoosePlan={handleChoosePlan}
                  isPending={isPending}
                />
              );
            }}
          </AsyncBoundary>

          <div className="text-center pb-1 px-4">
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={handleComparePlans}
            >
              Comparar todos los planes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ViewPlansSheet open={showPlansSheet} setOpen={setShowPlansSheet} />
    </>
  );
}
