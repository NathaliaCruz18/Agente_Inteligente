import {
  DescriptionMarkdownEditor,
  FormInput,
  FormTextarea,
  Label,
  ScrollArea,
  Separator,
} from "arxatec-ui";
import { CaseSelect } from "@/components/shared";
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { cn } from "@/utilities";
import type { Task as TaskDetail } from "@/types";
import { ControlledDateRange } from "../../../controlled_date_range";
import { FormPrioritySelect } from "../../../form_priority_select";
import { SelectColumn } from "../../../select_column";
import { SelectMember } from "../../../select_member";
import { Subtasks, TagsSelect, TaskAttachments } from "../../../";
import type { UpdateTaskFormValues } from "../../../../types";
import { TimeTracking } from "../../../time_tracking";

interface UpdateTaskScrollProps {
  task: TaskDetail;
  taskId: string;
  isDesktop: boolean;
  formLocked: boolean;
  register: UseFormRegister<UpdateTaskFormValues>;
  control: Control<UpdateTaskFormValues>;
  errors: FieldErrors<UpdateTaskFormValues>;
}

export function UpdateTaskScroll({
  task,
  taskId,
  isDesktop,
  formLocked,
  register,
  control,
  errors,
}: UpdateTaskScrollProps) {
  return (
    <ScrollArea className="flex-1 min-h-0">
      <div className="pb-4 pt-4">
        <fieldset
          disabled={formLocked}
          className={formLocked ? "opacity-60" : ""}
        >
          <div className="px-4 space-y-4 pb-4">
            <FormInput<UpdateTaskFormValues>
              size="sm"
              name="title"
              register={register}
              label="Título"
              placeholder="Ej. Revisar documento"
              errors={errors}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 items-start justify-start gap-2">
              <div
                className={
                  formLocked || !!task.parent_id
                    ? "pointer-events-none opacity-60"
                    : ""
                }
              >
                <SelectColumn control={control} errors={errors} />
              </div>

              <div className={formLocked ? "pointer-events-none" : ""}>
                <ControlledDateRange<UpdateTaskFormValues>
                  optional
                  startDateField="start_date"
                  dueDateField="due_date"
                  control={control}
                  errors={errors}
                />
              </div>

              <Controller
                name="tag_ids"
                control={control}
                render={({ field }) => (
                  <TagsSelect
                    label="Etiquetas"
                    optional
                    value={field.value ?? []}
                    onChange={field.onChange}
                  />
                )}
              />

              <div className={formLocked ? "pointer-events-none" : ""}>
                <FormPrioritySelect
                  control={control}
                  errors={errors}
                  name="priority"
                />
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
                      defaultValue={task.assigned_to?.id ?? undefined}
                      onChange={field.onChange}
                      placeholder="Selecciona un miembro"
                      label="Asignado a"
                    />
                  )}
                />
              </div>
            </div>

            {!task.parent_id && (
              <div
                className={formLocked ? "pointer-events-none opacity-60" : ""}
              >
                <CaseSelect<UpdateTaskFormValues>
                  size="sm"
                  isOptional
                  tooltip="Una tarea puede ser asociada a un caso y este se sincronizará con el caso. Cada caso puede tener multiples tares asociadas, pero no es obligatorio."
                  name="case_id"
                  control={control}
                  errors={errors}
                  defaultValue={task.case_id}
                />
              </div>
            )}
            {isDesktop ? (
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
            ) : (
              <FormTextarea<UpdateTaskFormValues>
                optional
                name="description"
                register={register}
                label="Descripción"
                placeholder="Ej. Para revisar el documento..."
                errors={errors}
              />
            )}
          </div>
        </fieldset>

        <Separator />

        <div className="mt-4">
          {!task.parent_id && <Subtasks task={task} subtasks={task.subtasks} />}
          <TaskAttachments
            task={task}
            taskId={taskId}
            attachments={task.attachments}
          />
        </div>
      </div>
    </ScrollArea>
  );
}
