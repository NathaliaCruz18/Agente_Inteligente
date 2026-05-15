import { useMemo } from "react";
import {
  differenceInDays,
  isSameMonth,
  startOfMonth,
  endOfMonth,
} from "date-fns";

interface UseTaskPositionParams {
  months: Date[];
  monthWidth: number;
}

export const useTaskPosition = ({
  months,
  monthWidth,
}: UseTaskPositionParams) => {
  const getDayPosition = (date: Date) => {
    const startOfTargetMonth = startOfMonth(date);
    const monthIndex = months.findIndex((m) =>
      isSameMonth(m, startOfTargetMonth),
    );
    if (monthIndex === -1) return 0;

    const daysInMonth =
      differenceInDays(endOfMonth(date), startOfTargetMonth) + 1;
    const dayOfMonth = date.getDate() - 1;

    return monthIndex * monthWidth + (dayOfMonth / daysInMonth) * monthWidth;
  };

  const getTaskStyles = (
    taskStartStr: string | null,
    taskDueStr: string | null,
  ) => {
    let taskStart = taskStartStr ? new Date(taskStartStr) : null;
    let taskDue = taskDueStr ? new Date(taskDueStr) : null;

    if (taskStart && !taskDue) taskDue = taskStart;
    if (taskDue && !taskStart) taskStart = taskDue;

    if (!taskStart || !taskDue) return { show: false, left: 0, width: 0 };

    const left = getDayPosition(taskStart);
    const right = getDayPosition(taskDue) + monthWidth / 30;

    return {
      show: true,
      left,
      width: Math.max(30, right - left),
    };
  };

  const todayPosition = useMemo(
    () => getDayPosition(new Date()),
    [months, monthWidth],
  );

  return { getDayPosition, getTaskStyles, todayPosition };
};
