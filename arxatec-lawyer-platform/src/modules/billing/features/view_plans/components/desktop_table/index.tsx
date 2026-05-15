import React from "react";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "arxatec-ui";
import { Loader2 } from "lucide-react";
import { features } from "../../constants";
import { FeatureRow } from "../";
import type { Plan } from "../../types";
import { PLAN_CODES } from "../../types";

interface DesktopTableProps {
  plans: Plan[];
  onSelect: (plan: Plan) => void;
  isLoading?: boolean;
}

export function DesktopTable({
  plans,
  onSelect,
  isLoading = false,
}: DesktopTableProps) {
  const categories = Array.from(
    new Set(features.map((feature) => feature.category)),
  );

  if (plans.length === 0) return null;

  const totalColumns = plans.length + 1;

  return (
    <Table className="w-full table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead className="w-[30%] min-w-[200px]">
            Características
          </TableHead>

          {plans.map((plan) => (
            <TableHead key={plan.id} className="text-center">
              {plan.name}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>

      <TableBody>
        {categories.map((category) => {
          const categoryFeatures = features.filter(
            (feature) => feature.category === category,
          );

          return (
            <React.Fragment key={category}>
              <TableRow className="bg-muted/50">
                <TableCell colSpan={totalColumns} className="font-semibold">
                  {category}
                </TableCell>
              </TableRow>

              {categoryFeatures.map((feature, index) => (
                <FeatureRow
                  key={`${category}-${index}`}
                  feature={feature}
                  plans={plans}
                />
              ))}
            </React.Fragment>
          );
        })}

        <TableRow className="hover:bg-card">
          <TableCell className="p-4" />

          {plans.map((plan) => (
            <TableCell key={plan.id} className="p-4">
              <Button
                size="sm"
                className="flex w-full items-center justify-center gap-2"
                variant={
                  plan.id === PLAN_CODES.PROFESSIONAL ? "default" : "secondary"
                }
                onClick={() => onSelect(plan)}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                ) : null}

                <span className="truncate">{plan.buttonText}</span>
              </Button>
            </TableCell>
          ))}
        </TableRow>
      </TableBody>
    </Table>
  );
}
