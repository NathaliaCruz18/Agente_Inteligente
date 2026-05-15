import { TableCell, TableRow } from "arxatec-ui";
import type { Feature, Plan } from "../../types";
import { FeatureCell } from "..";

export function FeatureRow({
  feature,
  plans,
}: {
  feature: Feature;
  plans: Plan[];
}) {
  const getFeatureValue = (planId: string) => {
    const planKey =
      planId === "basic"
        ? "freeTrial"
        : planId === "professional"
        ? "businessPlan"
        : planId === "enterprise"
        ? "enterprisePlan"
        : "corporatePlan";

    return feature[planKey as keyof Feature];
  };

  return (
    <TableRow>
      <TableCell className="font-medium">
        <div className="flex items-center gap-2">{feature.name}</div>
      </TableCell>
      {plans.map((plan) => (
        <TableCell key={plan.id}>
          <FeatureCell value={getFeatureValue(plan.id)} />
        </TableCell>
      ))}
    </TableRow>
  );
}
