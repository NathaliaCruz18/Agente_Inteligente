import {
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "arxatec-ui";
import {
  FinancePaymentMethod,
  FinancePaymentMethodIcon,
  FinancePaymentMethodLabel,
} from "@/types";
import { Controller } from "react-hook-form";
import type { Control, FieldErrors, FieldValues, Path } from "react-hook-form";

interface Props<T extends FieldValues = FieldValues> {
  control: Control<T>;
  errors: FieldErrors<T>;
  name?: Path<T>;
}

export const MethodPaymentSelect = <T extends FieldValues = FieldValues>({
  control,
  errors,
  name = "payment_method" as Path<T>,
}: Props<T>) => {
  return (
    <div className="flex flex-col w-full">
      <Label htmlFor="payment_method" className="mb-2 flex gap-1 items-center">
        Metodo de pago
        <span className="text-xs text-muted-foreground font-normal">
          (Opcional)
        </span>
      </Label>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Select
            onValueChange={(val) =>
              field.onChange(val === "" ? undefined : val)
            }
            value={field.value ?? ""}
          >
            <SelectTrigger size="sm" className="w-full">
              <SelectValue placeholder="Selecciona el metodo de pago" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {Object.values(FinancePaymentMethod).map((method) => {
                  const Icon = FinancePaymentMethodIcon[method];
                  const label = FinancePaymentMethodLabel[method];
                  return (
                    <SelectItem key={method} value={method}>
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
