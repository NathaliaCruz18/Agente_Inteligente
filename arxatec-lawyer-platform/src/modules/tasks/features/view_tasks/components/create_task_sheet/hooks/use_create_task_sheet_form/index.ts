import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useFormState } from "react-hook-form";
import type { Task as TaskDetail } from "@/types";
import { createTaskSchema } from "../../../../schemas";
import type { CreateTaskDraftPayload } from "../../../../services";
import type { CreateTaskFormValues, CreateTaskType } from "../../../../types";
import { parseTaskDate } from "../../../../utils";

interface UseCreateTaskSheetFormParams {
  open: boolean;
  draftData: CreateTaskDraftPayload | undefined;
  liveDraftTask: TaskDetail | undefined;
}

export function useCreateTaskSheetForm({
  open,
  draftData,
  liveDraftTask,
}: UseCreateTaskSheetFormParams) {
  const savedRef = useRef(false);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  const {
    control,
    formState: { errors },
    register,
    handleSubmit,
    reset,
    watch,
  } = useForm<CreateTaskFormValues, unknown, CreateTaskType>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      column_id: "",
      assigned_to_user_id: null,
      priority: undefined,
    },
  });

  const { isDirty } = useFormState({ control });

  const resetWizard = () => {
    setSelectedTagIds([]);
    reset({
      title: "",
      description: "",
      column_id: "",
      assigned_to_user_id: null,
      priority: undefined,
      start_date: undefined,
      due_date: undefined,
      case_id: undefined,
    });
  };

  useEffect(() => {
    if (!open) {
      resetWizard();
      return;
    }
    const task = draftData?.task;
    if (!task) return;
    reset({
      title: task.title ?? "",
      description: task.description ?? "",
      column_id: task.column.id,
      start_date: parseTaskDate(task.start_date),
      due_date: parseTaskDate(task.due_date),
      assigned_to_user_id: task.assigned_to?.id ?? null,
      case_id: task.case_id,
      priority: task.priority ?? undefined,
    });
    setSelectedTagIds(task.tags?.map((x) => x.id) ?? []);
  }, [open, draftData?.task?.id, draftData?.task, reset]);

  const columnIdWatched = watch("column_id");
  const caseIdWatched = watch("case_id");

  const taskForSubtasksAndAttachments = useMemo((): TaskDetail | null => {
    const base = draftData?.task;
    if (!base) return null;
    const columnId =
      (columnIdWatched && columnIdWatched.length > 0
        ? columnIdWatched
        : base.column.id) ?? base.column.id;
    const mergedCaseId =
      isDirty && caseIdWatched === undefined
        ? undefined
        : caseIdWatched ?? base.case_id;

    const fromServer = liveDraftTask;
    return {
      ...base,
      ...(fromServer && {
        attachments: fromServer.attachments,
        folder_id: fromServer.folder_id,
        subtasks: fromServer.subtasks,
        children_count: fromServer.children_count,
      }),
      column: { ...base.column, id: columnId },
      case_id: mergedCaseId,
    };
  }, [draftData?.task, liveDraftTask, columnIdWatched, caseIdWatched, isDirty]);

  return {
    control,
    errors,
    register,
    handleSubmit,
    reset,
    isDirty,
    selectedTagIds,
    setSelectedTagIds,
    resetWizard,
    savedRef,
    taskForSubtasksAndAttachments,
  };
}
