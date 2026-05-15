import type { CreateEntitySchemaType } from "../../types";
import { type UseFormReturn } from "react-hook-form";
import { FormInput, FormTextarea, Button } from "arxatec-ui";
import { X, Plus } from "lucide-react";
import { useFieldArray } from "react-hook-form";
import { SelectRol } from "../../../select_rol";

interface Props {
  form: UseFormReturn<CreateEntitySchemaType>;
  onSubmit: (data: CreateEntitySchemaType) => void;
}

export const Form = ({ form, onSubmit }: Props) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "alias" as never,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-3">
        <FormInput
          size="sm"
          label="Nombre"
          name="name"
          type="text"
          placeholder="Ej. Juan Perez"
          register={register}
          errors={errors}
        />
        <FormTextarea
          label="Descripción"
          name="description"
          placeholder="Ej. Descripción de la entidad..."
          register={register}
          errors={errors}
        />
        <SelectRol control={control} errors={errors} size="sm" />
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">
            Alias{" "}
            <span className="text-xs text-muted-foreground">(Opcional)</span>
          </label>
          <div className="flex flex-col gap-2">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="grid grid-cols-[1fr_auto] gap-2 items-center"
              >
                <FormInput
                  size="sm"
                  name={`alias.${index}`}
                  type="text"
                  placeholder="Ej. Don Juan"
                  register={register}
                  errors={errors}
                  className="w-full flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="size-8 shrink-0 "
                  onClick={() => remove(index)}
                >
                  <X className="size-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append("")}
              className="w-full"
            >
              <Plus className="size-4" />
              Agregar alias
            </Button>
          </div>
          {errors.alias && (
            <p className="text-sm text-rose-500">
              {errors.alias.message as string}
            </p>
          )}
        </div>
      </div>
    </form>
  );
};
