import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect } from "react";
import { useForm, useFormState } from "react-hook-form";
import type { Task as TaskDetail } from "@/types";
import { updateTaskSchema } from "../../../../schemas";
import type { UpdateTaskFormValues, UpdateTaskType } from "../../../../types";
import { parseTaskDate } from "../../../../utils";

function taskToFormValues(task: TaskDetail): UpdateTaskFormValues {
  return {
    title: task.title || "",
    description: task.description || "",
    column_id: task.column?.id || "",
    start_date: parseTaskDate(task.start_date),
    due_date: parseTaskDate(task.due_date),
    case_id: task.case_id || undefined,
    assigned_to_user_id: task.assigned_to?.id ?? null,
    tag_ids: task.tags?.map((t) => t.id) ?? [],
    priority: task.priority ?? undefined,
  };
}

interface UseUpdateTaskSheetFormParams {
  data: TaskDetail | undefined;
}

export function useUpdateTaskSheetForm({ data }: UseUpdateTaskSheetFormParams) {
  const {
    control,
    formState: { errors },
    register,
    handleSubmit,
    reset,
  } = useForm<UpdateTaskFormValues, unknown, UpdateTaskType>({
    resolver: zodResolver(updateTaskSchema),
    defaultValues: {
      title: "",
      column_id: "",
      assigned_to_user_id: undefined,
      tag_ids: [],
      priority: undefined,
    },
  });

  const { isDirty } = useFormState({ control });

  useEffect(() => {
    if (!data || isDirty) return;
    reset(taskToFormValues(data));
  }, [data, reset, isDirty]);

  const resetFromTask = useCallback(
    (task: TaskDetail | undefined) => {
      if (task) reset(taskToFormValues(task));
    },
    [reset],
  );

  return {
    control,
    errors,
    register,
    handleSubmit,
    reset,
    isDirty,
    resetFromTask,
  };
}
