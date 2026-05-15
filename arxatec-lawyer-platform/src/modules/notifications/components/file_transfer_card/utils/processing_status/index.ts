import type { FileProcessingStatus } from "@/types/documents";
import { STATUS_PRIORITY } from "../../constants";

export const getMostAdvancedStatus = (
  ...statuses: Array<FileProcessingStatus | undefined>
): FileProcessingStatus | undefined => {
  return statuses.reduce<FileProcessingStatus | undefined>(
    (current, candidate) => {
      if (!candidate) return current;
      if (!current) return candidate;

      return STATUS_PRIORITY[candidate] >= STATUS_PRIORITY[current]
        ? candidate
        : current;
    },
    undefined
  );
};
