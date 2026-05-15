import {
  DescriptionMarkdownEditor,
  FormInput,
  Label,
  ScrollArea,
  Separator,
} from "arxatec-ui";
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { CaseSelect } from "@/components/shared";
import { cn } from "@/utilities";
import type { Task as TaskDetail } from "@/types";
import type { CreateTaskFormValues } from "../../../../types";
import type { CreateTaskDraftPayload } from "../../../../services";
import { ControlledDateRange } from "../../../controlled_date_range";
import { FormPrioritySelect } from "../../../form_priority_select";
import { SelectColumn, Subtasks, TagsSelect, TaskAttachments } from "../../../";
import { SelectMember } from "../../../select_member";
import { TimeTracking } from "../../../time_tracking";

interface CreateTaskScrollProps {
  draftData: CreateTaskDraftPayload | undefined;
  taskId?: string;
  formLocked: boolean;
  register: UseFormRegister<CreateTaskFormValues>;
  control: Control<CreateTaskFormValues>;
  errors: FieldErrors<CreateTaskFormValues>;
  selectedTagIds: string[];
  onSelectedTagIdsChange: (ids: string[]) => void;
  taskForSubtasksAndAttachments: TaskDetail | null;
  isCreating: boolean;
}

export function CreateTaskScroll({
  draftData,
  taskId,
  formLocked,
  register,
  control,
  errors,
  selectedTagIds,
  onSelectedTagIdsChange,
  taskForSubtasksAndAttachments,
  isCreating,
}: CreateTaskScrollProps) {
  return (
    <ScrollArea className="flex-1 min-h-0">
      <div className="pb-4 pt-4">
        <fieldset
          disabled={formLocked}
          className={formLocked ? "opacity-60" : ""}
        >
          <div className="px-4 space-y-4 pb-4">
            <FormInput<CreateTaskFormValues>
              size="sm"
              name="title"
              register={register}
              label="Título"
              placeholder="Ej. Revisar documento"
              errors={errors}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 items-start justify-start gap-2">
              <div className={formLocked ? "pointer-events-none" : ""}>
                <SelectColumn control={control} errors={errors} />
              </div>

              <div className={formLocked ? "pointer-events-none" : ""}>
                <ControlledDateRange<CreateTaskFormValues>
                  startDateField="start_date"
                  dueDateField="due_date"
                  control={control}
                  errors={errors}
                  optional
                />
              </div>
              <TagsSelect
                label="Etiquetas"
                optional
                value={selectedTagIds}
                onChange={onSelectedTagIdsChange}
              />
              <div className={formLocked ? "pointer-events-none" : ""}>
                <FormPrioritySelect control={control} errors={errors} />
              </div>
              <div className={formLocked ? "pointer-events-none" : ""}>
                <TimeTracking taskId={taskId} />
              </div>
              <div className={formLocked ? "pointer-events-none" : ""}>
                <Controller
                  name="assigned_to_user_id"
                  control={control}
                  render={({ field }) => (
                    <SelectMember
                      optional
                      valueType="user"
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Selecciona un miembro"
                      label="Asignado a"
                    />
                  )}
                />
              </div>
            </div>
            <div className={formLocked ? "pointer-events-none" : ""}>
              <CaseSelect<CreateTaskFormValues>
                size="sm"
                isOptional
                tooltip="Una tarea puede ser asociada a un caso y este se sincronizará con el caso..."
                name="case_id"
                control={control}
                errors={errors}
              />
            </div>

            <div>
              <Label
                className="mb-2 flex items-center gap-2"
                htmlFor="description"
              >
                Descripción
                <span className="text-xs text-muted-foreground">
                  {" "}
                  (Opcional)
                </span>
              </Label>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <DescriptionMarkdownEditor
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    placeholder="Ej. Para revisar el documento..."
                    disabled={formLocked}
                    className={cn(errors.description && "border-rose-500/10")}
                  />
                )}
              />
              {errors.description && (
                <p
                  className="text-sm text-rose-500 mt-2"
                  data-testid="description-error"
                >
                  {errors.description.message as string}
                </p>
              )}
            </div>
          </div>
        </fieldset>

        <Separator />

        {draftData && taskForSubtasksAndAttachments && draftData.task_id ? (
          <div className="mt-4">
            <Subtasks
              task={taskForSubtasksAndAttachments}
              subtasks={taskForSubtasksAndAttachments.subtasks}
              disabled={isCreating}
            />
            <TaskAttachments
              task={taskForSubtasksAndAttachments}
              taskId={draftData.task_id}
              disabled={isCreating}
            />
          </div>
        ) : null}
      </div>
    </ScrollArea>
  );
}
