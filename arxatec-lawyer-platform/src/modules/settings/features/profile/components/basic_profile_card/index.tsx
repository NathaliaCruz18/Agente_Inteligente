import { Controller, useFormContext } from "react-hook-form";
import {
  AvatarInput,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  Label,
  FormInput,
} from "arxatec-ui";
import { USER_GENDER } from "@/types";
import type { GetAllResponse, UpdateProfileSchemaType } from "../../types";
import { Circle, Mars, Venus } from "lucide-react";

interface BasicProfileCardProps {
  user?: GetAllResponse;
}

export const BasicProfileCard = ({ user }: BasicProfileCardProps) => {
  const {
    control,
    register,
    setValue,
    formState: { errors },
  } = useFormContext<UpdateProfileSchemaType>();

  return (
    <Card>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Controller
              name="avatar"
              control={control}
              render={({ field: { onChange } }) => (
                <AvatarInput
                  fullName={`${user?.first_name || ""} ${
                    user?.last_name || ""
                  }`}
                  onAvatarChange={(file) => {
                    onChange(file);
                    setValue("remove_profile_image", file ? false : true, {
                      shouldDirty: true,
                    });
                  }}
                  defaultAvatar={user?.profile_image || undefined}
                />
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput<UpdateProfileSchemaType>
              label="Nombre"
              name="name"
              placeholder="Ej. Juan"
              register={register}
              errors={errors}
              size="sm"
            />
            <FormInput<UpdateProfileSchemaType>
              label="Apellido"
              name="surname"
              placeholder="Ej. Perez"
              register={register}
              errors={errors}
              size="sm"
            />
            <FormInput<UpdateProfileSchemaType>
              label="Número de celular"
              name="phone"
              placeholder="Ej. +51 987654321"
              register={register}
              errors={errors}
              optional
              size="sm"
            />
            <FormInput<UpdateProfileSchemaType>
              label="Correo electrónico"
              name="email"
              placeholder="Ej. juan.perez@example.com"
              register={register}
              errors={errors}
              disabled
              size="sm"
            />
          </div>
          <div>
            <Label className="flex items-center gap-2 mb-2">
              Genero
              <span className="text-xs text-muted-foreground">(Opcional)</span>
            </Label>
            <Controller
              name="gender"
              control={control}
              render={({ field: { value, onChange } }) => (
                <ButtonGroup className="w-full grid grid-cols-3">
                  <Button
                    type="button"
                    variant={value === USER_GENDER.MALE ? "default" : "outline"}
                    className="w-full"
                    size="sm"
                    onClick={() =>
                      onChange(
                        value === USER_GENDER.MALE
                          ? undefined
                          : USER_GENDER.MALE
                      )
                    }
                  >
                    <Mars className="size-4" />
                    Masculino
                  </Button>
                  <Button
                    type="button"
                    variant={
                      value === USER_GENDER.FEMALE ? "default" : "outline"
                    }
                    className="w-full"
                    size="sm"
                    onClick={() =>
                      onChange(
                        value === USER_GENDER.FEMALE
                          ? undefined
                          : USER_GENDER.FEMALE
                      )
                    }
                  >
                    <Venus className="size-4" />
                    Femenino
                  </Button>
                  <Button
                    type="button"
                    variant={
                      value === USER_GENDER.UNSPECIFIED ? "default" : "outline"
                    }
                    className="w-full"
                    size="sm"
                    onClick={() =>
                      onChange(
                        value === USER_GENDER.UNSPECIFIED
                          ? undefined
                          : USER_GENDER.UNSPECIFIED
                      )
                    }
                  >
                    <Circle className="size-4" />
                    Otro
                  </Button>
                </ButtonGroup>
              )}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
