import { AlertTriangle, Check, Loader2, X } from "lucide-react";
import {
  FILE_PROCESSING_STATUS,
  FILE_PROCESSING_UI_STATUS,
  type FileProcessingDisplayStatus,
} from "@/types/documents";
import { cn } from "@/utilities";

interface Props {
  status: FileProcessingDisplayStatus;
  className?: string;
}

export const ProcessingStatusIcon = ({ status, className }: Props) => {
  switch (status) {
    case FILE_PROCESSING_UI_STATUS.UPLOADING:
      return (
        <Loader2
          className={cn("size-3.5 animate-spin text-foreground", className)}
        />
      );

    case FILE_PROCESSING_STATUS.QUEUED:
    case FILE_PROCESSING_STATUS.PROCESSING:
      return (
        <Loader2
          className={cn("size-3.5 animate-spin text-foreground", className)}
        />
      );

    case FILE_PROCESSING_STATUS.COMPLETED:
      return <Check className={cn("size-3.5 text-foreground", className)} />;

    case FILE_PROCESSING_STATUS.PARTIALLY_COMPLETED:
      return (
        <AlertTriangle className={cn("size-3.5 text-foreground", className)} />
      );

    case FILE_PROCESSING_STATUS.FAILED:
      return <X className={cn("size-3.5 text-foreground", className)} />;

    default:
      return (
        <Loader2
          className={cn("size-3.5 animate-spin text-foreground", className)}
        />
      );
  }
};
