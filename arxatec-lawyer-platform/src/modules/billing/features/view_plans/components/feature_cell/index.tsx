import { Check } from "lucide-react";
import type { FeatureValue } from "../../types";

export function FeatureCell({ value }: { value: FeatureValue }) {
  if (typeof value === "boolean") {
    return value ? (
      <Check className="size-4 text-primary" />
    ) : (
      <span className="text-muted-foreground">—</span>
    );
  }
  return <span className="text-sm">{value}</span>;
}
