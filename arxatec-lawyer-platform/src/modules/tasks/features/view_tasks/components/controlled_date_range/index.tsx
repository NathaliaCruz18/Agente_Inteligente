import { DateRangePicker } from "arxatec-ui";
import type { Control, FieldErrors, FieldValues, Path } from "react-hook-form";
import { Controller } from "react-hook-form";

interface Props<T extends FieldValues> {
  control: Control<T>;
  errors: FieldErrors<T>;
  startDateField?: Path<T>;
  dueDateField?: Path<T>;
  optional?: boolean;
}

export const ControlledDateRange = <T extends FieldValues>({
  control,
  errors,
  startDateField = "start_date" as Path<T>,
  dueDateField = "due_date" as Path<T>,
  optional = false,
}: Props<T>) => {
  const startError = errors[startDateField];
  const dueError = errors[dueDateField];
  const errorMessage =
    (startError && typeof startError === "object" && "message" in startError
      ? String(startError.message)
      : undefined) ||
    (dueError && typeof dueError === "object" && "message" in dueError
      ? String(dueError.message)
      : undefined);

  return (
    <Controller
      control={control}
      name={startDateField}
      render={({ field: startField }) => (
        <Controller
          control={control}
          name={dueDateField}
          render={({ field: dueField }) => (
            <DateRangePicker
              startDate={startField.value}
              dueDate={dueField.value}
              onStartDateChange={startField.onChange}
              onDueDateChange={dueField.onChange}
              errorMessage={errorMessage}
              optional={optional}
            />
          )}
        />
      )}
    />
  );
};
