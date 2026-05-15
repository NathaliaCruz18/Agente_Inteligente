import { Check, Circle, Loader2, Minus, X } from "lucide-react";
import {
  STAGE_STATUS,
  type StageRecord,
} from "@/hooks/use_file_processing/types";
import { cn } from "@/utilities";

interface Props {
  status: StageRecord["status"];
  className?: string;
}

export const StageStatusIcon = ({ status, className }: Props) => {
  switch (status) {
    case STAGE_STATUS.COMPLETED:
      return (
        <Check className={cn("size-3.5 shrink-0 text-foreground", className)} />
      );

    case STAGE_STATUS.PROCESSING:
      return (
        <Loader2
          className={cn(
            "size-3.5 shrink-0 animate-spin text-foreground",
            className,
          )}
        />
      );

    case STAGE_STATUS.FAILED:
      return (
        <X className={cn("size-3.5 shrink-0 text-foreground", className)} />
      );

    case STAGE_STATUS.SKIPPED:
      return (
        <Minus
          className={cn("size-3.5 shrink-0 text-muted-foreground", className)}
        />
      );

    case STAGE_STATUS.PENDING:
    default:
      return (
        <Circle
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground/70",
            className,
          )}
        />
      );
  }
};
