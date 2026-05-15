import { FormSelect } from "arxatec-ui";
import type { Control, FieldErrors, FieldValues } from "react-hook-form";
import {
  EntityRoles,
  EntityRoleLabel,
  EntityRoleIcon,
  type EntityRole,
} from "@/types/entities";
import { cn } from "@/utilities";
import type { Path } from "react-hook-form";

const ROL_OPTIONS = (Object.keys(EntityRoles) as EntityRole[]).map((role) => ({
  value: EntityRoles[role],
  label: EntityRoleLabel[EntityRoles[role]],
}));

interface SelectRolProps<T extends FieldValues = FieldValues> {
  name?: Path<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
  size?: "default" | "sm";
}

export const SelectRol = <T extends FieldValues = FieldValues>({
  name = "rol" as Path<T>,
  control,
  errors,
  size = "sm",
}: SelectRolProps<T>) => (
  <FormSelect
    size={size}
    label="Rol"
    name={name}
    control={control}
    options={ROL_OPTIONS}
    placeholder="Selecciona un rol"
    errors={errors}
    renderItem={(option) => {
      const Icon = EntityRoleIcon[option.value as EntityRole];
      return (
        <span className={cn("flex items-center gap-2")}>
          {Icon ? <Icon className="size-4 shrink-0" /> : null}
          {option.label}
        </span>
      );
    }}
  />
);
