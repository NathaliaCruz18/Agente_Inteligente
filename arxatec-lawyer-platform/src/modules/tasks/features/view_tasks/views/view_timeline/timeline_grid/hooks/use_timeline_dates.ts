import { useMemo } from "react";
import {
  addMonths,
  subMonths,
  eachMonthOfInterval,
  startOfMonth,
  endOfMonth,
} from "date-fns";
import type { Column } from "@/types";

export const useTimelineDates = (columns: Column[]) => {
  const { startDate, endDate } = useMemo(() => {
    let minDate: Date | null = null;
    let maxDate: Date | null = null;

    columns.forEach((col) => {
      col.tasks.forEach((task) => {
        if (task.start_date) {
          const start = new Date(task.start_date);
          if (!minDate || start < minDate) minDate = start;
          if (!maxDate || start > maxDate) maxDate = start;
        }
        if (task.due_date) {
          const due = new Date(task.due_date);
          if (!minDate || due < minDate) minDate = due;
          if (!maxDate || due > maxDate) maxDate = due;
        }
      });
    });

    const today = new Date();
    if (!minDate || !maxDate) {
      return {
        startDate: startOfMonth(subMonths(today, 3)),
        endDate: endOfMonth(addMonths(today, 9)),
      };
    }

    return {
      startDate: startOfMonth(subMonths(minDate, 2)),
      endDate: endOfMonth(addMonths(maxDate, 6)),
    };
  }, [columns]);

  const months = useMemo(
    () => eachMonthOfInterval({ start: startDate, end: endDate }),
    [startDate, endDate],
  );

  const today = new Date();

  return { startDate, endDate, months, today };
};
