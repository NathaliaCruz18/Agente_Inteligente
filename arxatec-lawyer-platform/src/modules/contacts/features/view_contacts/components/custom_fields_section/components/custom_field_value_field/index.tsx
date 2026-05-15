import {
  Button,
  Calendar,
  Checkbox,
  FormInput,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "arxatec-ui";
import type { ContactCustomFieldItem } from "@/types";
import { cn } from "@/utilities/class";
import { format, isValid, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef } from "react";
import type {
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";
import type { CustomFieldValueOnlyValues } from "../../schemas";

function defaultValueForType(type: ContactCustomFieldItem["type"]): string {
  if (type === "checkbox") return "false";
  return "";
}

interface Props {
  control: Control<CustomFieldValueOnlyValues>;
  register: UseFormRegister<CustomFieldValueOnlyValues>;
  errors: FieldErrors<CustomFieldValueOnlyValues>;
  fieldType: ContactCustomFieldItem["type"];
  sheetOpen: boolean;
  setValue: UseFormSetValue<CustomFieldValueOnlyValues>;
  resetValueWhenTypeChanges?: boolean;
  onCommit?: () => void;
}

export function CustomFieldValueField({
  control,
  register,
  errors,
  fieldType,
  sheetOpen,
  setValue,
  resetValueWhenTypeChanges = true,
  onCommit,
}: Props) {
  const isFirstTypeSync = useRef(true);

  const registerWithCommit = ((
    name: Parameters<UseFormRegister<CustomFieldValueOnlyValues>>[0],
    options?: Parameters<UseFormRegister<CustomFieldValueOnlyValues>>[1]
  ) => {
    if (onCommit && name === "value") {
      return register("value", {
        ...options,
        onBlur: (e: ReactFocusEvent<HTMLInputElement>) => {
          options?.onBlur?.(e);
          onCommit();
        },
        onKeyDown: (e: ReactKeyboardEvent<HTMLInputElement>) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.currentTarget.blur();
          }
        },
      } as never);
    }
    return register(name, options);
  }) as UseFormRegister<CustomFieldValueOnlyValues>;

  useEffect(() => {
    if (!sheetOpen) {
      isFirstTypeSync.current = true;
    }
  }, [sheetOpen]);

  useEffect(() => {
    if (!resetValueWhenTypeChanges || !sheetOpen) return;
    if (isFirstTypeSync.current) {
      isFirstTypeSync.current = false;
      return;
    }
    setValue("value", defaultValueForType(fieldType), { shouldValidate: true });
  }, [fieldType, sheetOpen, setValue, resetValueWhenTypeChanges]);

  const valueError = errors.value?.message;

  if (fieldType === "checkbox") {
    return (
      <div>
        <Controller
          name="value"
          control={control}
          render={({ field }) => (
            <div className="flex items-center gap-2">
              <Checkbox
                id="custom-field-value-checkbox"
                checked={field.value === "true"}
                onCheckedChange={(checked) => {
                  const v = checked === true ? "true" : "false";
                  field.onChange(v);
                  queueMicrotask(() => onCommit?.());
                }}
              />
              <Label
                htmlFor="custom-field-value-checkbox"
                className="font-normal text-muted-foreground cursor-pointer"
              >
                {field.value === "true" ? "Sí" : "No"}
              </Label>
            </div>
          )}
        />
        {valueError ? (
          <p className="text-sm text-red-500">{valueError}</p>
        ) : null}
      </div>
    );
  }

  if (fieldType === "date") {
    return (
      <div>
        <Controller
          name="value"
          control={control}
          render={({ field }) => {
            const selected = (() => {
              if (!field.value?.trim()) return undefined;
              const parsed = parseISO(field.value);
              return isValid(parsed) ? parsed : undefined;
            })();
            return (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className={cn(
                      "w-full justify-between font-normal bg-card",
                      valueError && "border-rose-500/10! border!"
                    )}
                  >
                    {selected ? (
                      format(selected, "dd 'de' MMMM 'del' yyyy", {
                        locale: es,
                      })
                    ) : (
                      <span className="text-muted-foreground">
                        Seleccionar fecha
                      </span>
                    )}
                    <ChevronDown className="size-4 shrink-0" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selected}
                    onSelect={(d) => {
                      field.onChange(d ? format(d, "yyyy-MM-dd") : "");
                      queueMicrotask(() => onCommit?.());
                    }}
                    defaultMonth={selected || new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            );
          }}
        />
        {valueError ? (
          <p className="text-sm text-red-500">{valueError}</p>
        ) : null}
      </div>
    );
  }

  if (fieldType === "number") {
    return (
      <FormInput
        size="sm"
        name="value"
        type="number"
        register={registerWithCommit}
        errors={errors}
        placeholder="Ej. 42"
      />
    );
  }

  return (
    <FormInput
      size="sm"
      name="value"
      register={registerWithCommit}
      errors={errors}
      placeholder="Contenido del campo"
    />
  );
}
