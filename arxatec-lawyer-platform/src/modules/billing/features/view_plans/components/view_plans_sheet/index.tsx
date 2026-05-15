import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  ScrollArea,
  Tabs,
  TabsList,
  TabsTrigger,
  AsyncBoundary,
} from "arxatec-ui";
import { useIsMobile } from "@/hooks";
import { useCallback, useState } from "react";
import type { PricingPeriod, Plan } from "../../types";
import { PLAN_CODES, PRICING_PERIODS } from "../../types";
import {
  DesktopTable,
  ErrorState,
  LoadingState,
  MobileTabs,
  PlanCard,
} from "..";
import { useCheckout, useGetPlans } from "../../hooks";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const getPlanCode = (plan: Plan) => plan.id;

export const ViewPlansSheet: React.FC<Props> = ({ open, setOpen }) => {
  const isMobile = useIsMobile();

  const [pricingPeriod, setPricingPeriod] = useState<PricingPeriod>(
    PRICING_PERIODS.MONTHLY
  );

  const [checkoutPlanCode, setCheckoutPlanCode] = useState<string | null>(null);

  const { data: plans, isLoading, isError } = useGetPlans();
  const { mutate: checkout, isPending } = useCheckout();

  const executeCheckout = useCallback(
    (plan: Plan) => {
      const priceId =
        pricingPeriod === PRICING_PERIODS.MONTHLY
          ? plan.priceMonthlyId
          : plan.priceYearlyId;

      if (!priceId) return;

      setCheckoutPlanCode(getPlanCode(plan));

      checkout(priceId, {
        onSettled: () => {
          setCheckoutPlanCode(null);
        },
      });
    },
    [checkout, pricingPeriod]
  );

  const handleSelectPlan = (plan: Plan) => {
    if (plan.id === PLAN_CODES.CORPORATE) {
      window.open("https://wa.me/51912650822", "_blank");
      return;
    }

    executeCheckout(plan);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="lg:max-w-[70%]! max-w-full w-full gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>Planes y beneficios</SheetTitle>
          <SheetDescription>
            A continuación podrás ver los planes disponibles y seleccionar el
            que deseas contratar.
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-3.5rem)]">
          <AsyncBoundary
            isLoading={isLoading}
            isError={isError}
            data={plans}
            LoadingComponent={<LoadingState />}
            ErrorComponent={<ErrorState />}
          >
            {(plansData) => (
              <div className="px-4 pt-4">
                <div className="flex flex-col items-center justify-center gap-2">
                  <Tabs
                    value={pricingPeriod}
                    onValueChange={(value) =>
                      setPricingPeriod(value as PricingPeriod)
                    }
                  >
                    <TabsList>
                      <TabsTrigger value={PRICING_PERIODS.MONTHLY}>
                        Precio mensual
                      </TabsTrigger>
                      <TabsTrigger value={PRICING_PERIODS.YEARLY}>
                        Precio anual
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {plansData.map((plan) => {
                      const planCode = getPlanCode(plan);

                      return (
                        <PlanCard
                          key={planCode}
                          plan={plan}
                          pricingPeriod={pricingPeriod}
                          onSelect={handleSelectPlan}
                          isLoading={
                            isPending && checkoutPlanCode === planCode
                          }
                          isHighlighted={planCode === PLAN_CODES.PROFESSIONAL}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="mt-2 mb-8">
                  {isMobile ? (
                    <MobileTabs
                      plans={plansData}
                      onSelect={handleSelectPlan}
                      isLoading={isPending}
                    />
                  ) : (
                    <DesktopTable
                      plans={plansData}
                      onSelect={handleSelectPlan}
                      isLoading={isPending}
                    />
                  )}
                </div>
              </div>
            )}
          </AsyncBoundary>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};
