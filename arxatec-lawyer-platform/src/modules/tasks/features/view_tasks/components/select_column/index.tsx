import { useQuery } from "@tanstack/react-query";
import { getColumns } from "../../services";
import { Label, AsyncSelect } from "arxatec-ui";
import type { Control, FieldErrors, FieldValues, Path } from "react-hook-form";
import { Controller } from "react-hook-form";
import { useTasksParams } from "@/modules/tasks/hooks";

type ColumnFieldValues = FieldValues & { column_id: string };

interface Props<T extends ColumnFieldValues> {
  control: Control<T>;
  errors: FieldErrors<T>;
}

export function SelectColumn<T extends ColumnFieldValues>({
  control,
  errors,
}: Props<T>) {
  const { workspaceId, spaceId } = useTasksParams();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["columns-without-tasks"],
    queryFn: () => getColumns(workspaceId!, spaceId!, "false"),
  });

  return (
    <div className="w-full">
      <Label className="mb-[10px] block">Columna</Label>
      <Controller
        name={"column_id" as Path<T>}
        control={control}
        render={({ field }) => (
          <AsyncSelect
            size="sm"
            showAllOption={false}
            className="w-full"
            onChange={field.onChange}
            isError={isError}
            isLoading={isLoading}
            placeholder="Selecciona la columna"
            value={field.value}
            options={(data ?? []).map((col) => ({
              id: col.id ?? null,
              name: col.title.toUpperCase() ?? "Sin título",
            }))}
          />
        )}
      />
      {errors.column_id && (
        <p className="text-sm text-destructive mt-1">
          {errors.column_id.message as string}
        </p>
      )}
    </div>
  );
}
