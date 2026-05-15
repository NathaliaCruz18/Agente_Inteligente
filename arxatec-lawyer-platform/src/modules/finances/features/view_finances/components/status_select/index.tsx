import {
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "arxatec-ui";
import { FinanceStatus, FinanceStatusIcon, FinanceStatusLabel } from "@/types";
import { Controller } from "react-hook-form";
import type { Control, FieldErrors, FieldValues, Path } from "react-hook-form";

interface Props<T extends FieldValues = FieldValues> {
  control: Control<T>;
  errors: FieldErrors<T>;
  name?: Path<T>;
}
export const StatusSelect = <T extends FieldValues = FieldValues>({
  control,
  errors,
  name = "status" as Path<T>,
}: Props<T>) => {
  return (
    <div className="flex flex-col w-full">
      <Label htmlFor="status" className="mb-2 flex items-center gap-1">
        Estado
        <span className="text-xs text-muted-foreground font-normal">
          (Opcional)
        </span>
      </Label>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Select
            onValueChange={field.onChange}
            value={field.value}
            defaultValue={FinanceStatus.PENDING}
          >
            <SelectTrigger size="sm" className="w-full">
              <SelectValue placeholder="Selecciona el estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {Object.values(FinanceStatus).map((status) => {
                  const Icon = FinanceStatusIcon[status];
                  const label = FinanceStatusLabel[status];
                  return (
                    <SelectItem key={status} value={status}>
                      <span className="flex items-center gap-2">
                        {Icon ? <Icon className="size-4" /> : null}
                        {label}
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectGroup>
            </SelectContent>
          </Select>
        )}
      />
      {errors[name] && (
        <span className="text-sm text-red-500 mt-1">
          {String(errors[name]?.message || "")}
        </span>
      )}
    </div>
  );
};
