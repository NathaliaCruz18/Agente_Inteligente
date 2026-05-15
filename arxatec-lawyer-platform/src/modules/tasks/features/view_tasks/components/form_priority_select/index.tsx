import { Badge, FormSelect, Label } from "arxatec-ui";
import { Flag } from "lucide-react";
import type { Control, FieldErrors, FieldValues, Path } from "react-hook-form";
import { cn } from "@/utilities";
import {
  PRIORITY_COLOR_OPTIONS,
  TASK_PRIORITIES,
  TaskPriorityLabel,
  type TaskPriority,
} from "@/types";

const TASK_PRIORITY_FORM_OPTIONS = [
  {
    value: TASK_PRIORITIES.CRITICAL,
    label: TaskPriorityLabel[TASK_PRIORITIES.CRITICAL],
  },
  {
    value: TASK_PRIORITIES.HIGH,
    label: TaskPriorityLabel[TASK_PRIORITIES.HIGH],
  },
  {
    value: TASK_PRIORITIES.MEDIUM,
    label: TaskPriorityLabel[TASK_PRIORITIES.MEDIUM],
  },
  {
    value: TASK_PRIORITIES.LOW,
    label: TaskPriorityLabel[TASK_PRIORITIES.LOW],
  },
] as const;

export interface FormPrioritySelectProps<T extends FieldValues = FieldValues> {
  control: Control<T>;
  errors?: FieldErrors<T>;
  name?: Path<T>;
  label?: string;
  placeholder?: string;
  size?: "default" | "sm";
}

export function FormPrioritySelect<T extends FieldValues = FieldValues>({
  name = "priority" as Path<T>,
  control,
  errors,
  label = "Prioridad",
  placeholder = "Selecciona la prioridad",
  size = "sm",
}: FormPrioritySelectProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      <FormSelect
        label={label}
        optional={true}
        size={size}
        name={name}
        control={control}
        placeholder={placeholder}
        errors={errors}
        options={[...TASK_PRIORITY_FORM_OPTIONS]}
        renderItem={(option) => {
          const colorOpt = PRIORITY_COLOR_OPTIONS.find(
            (o) => o.value === (option.value as TaskPriority)
          );
          return (
            <Badge
              className={cn(
                "flex items-center gap-1 w-full!",
                colorOpt?.background,
                colorOpt?.foreground
              )}
            >
              <Flag className={cn("size-4", colorOpt?.foreground)} />
              <span>{option.label}</span>
            </Badge>
          );
        }}
      />
    </div>
  );
}
