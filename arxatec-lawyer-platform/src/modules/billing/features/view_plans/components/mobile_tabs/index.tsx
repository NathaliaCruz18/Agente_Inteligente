import React from "react";
import {
  Button,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "arxatec-ui";
import { Info, Loader2 } from "lucide-react";
import { features } from "../../constants";
import { FeatureCell } from "..";
import type { Plan } from "../../types";
import { PLAN_CODES } from "../../types";

export const MobileTabs = ({
  plans,
  onSelect,
  isLoading,
}: {
  plans: Plan[];
  onSelect: (plan: Plan) => void;
  isLoading?: boolean;
}) => {
  const getPlanFeatures = (planId: string) => {
    const planKey =
      planId === PLAN_CODES.BASIC
        ? "freeTrial"
        : planId === PLAN_CODES.PROFESSIONAL
          ? "businessPlan"
          : planId === PLAN_CODES.ENTERPRISE
            ? "enterprisePlan"
            : PLAN_CODES.CORPORATE;
    return features.map((f) => ({
      ...f,
      value: f[planKey as keyof typeof f],
    }));
  };

  const categories = Array.from(new Set(features.map((f) => f.category)));

  if (!plans || plans.length === 0) return null;

  return (
    <Tabs defaultValue={plans[0]?.id || "basic"} className="mt-8">
      <TabsList className="w-full grid grid-cols-2 xs:grid-cols-4 sm:grid-cols-4 overflow-auto min-w-max gap-2 mb-10 h-auto p-1">
        {plans.map((plan) => (
          <TabsTrigger key={plan.id} value={plan.id}>
            {plan.name}
          </TabsTrigger>
        ))}
      </TabsList>
      {plans.map((plan) => {
        const planFeatures = getPlanFeatures(plan.id);
        return (
          <TabsContent key={plan.id} value={plan.id} className="mt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Características</TableHead>
                  <TableHead className="text-right">Incluido</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((category) => {
                  const categoryFeatures = planFeatures.filter(
                    (f) => f.category === category,
                  );
                  return (
                    <React.Fragment key={category}>
                      <TableRow className="bg-muted/50">
                        <TableCell colSpan={2} className="font-semibold">
                          {category}
                        </TableCell>
                      </TableRow>
                      {categoryFeatures.map((feature, idx) => (
                        <TableRow key={`${category}-${idx}`}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              {feature.name}
                              <Info className="size-4 text-muted-foreground" />
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {/* AQUÍ ESTÁ LA MAGIA: Forzamos la alineación a la derecha con flex */}
                            <div className="flex justify-end">
                              <FeatureCell value={feature.value} />
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </React.Fragment>
                  );
                })}
                <TableRow>
                  <TableCell colSpan={2} className="p-4">
                    {/* AQUÍ APLICAMOS TAMBIÉN EL FIX DEL BOTÓN PARA MÓVIL */}
                    <Button
                      className="w-full flex items-center justify-center gap-2"
                      variant={
                        plan.id === PLAN_CODES.PROFESSIONAL
                          ? "default"
                          : "secondary"
                      }
                      onClick={() => onSelect(plan)}
                      disabled={isLoading}
                    >
                      {isLoading && (
                        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                      )}
                      <span className="truncate">{plan.buttonText}</span>
                    </Button>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TabsContent>
        );
      })}
    </Tabs>
  );
};
