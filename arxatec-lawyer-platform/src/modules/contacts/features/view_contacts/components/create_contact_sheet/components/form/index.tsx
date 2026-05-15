import type { CreateContactSchemaType } from "../../types";
import { type UseFormReturn, useWatch } from "react-hook-form";
import { AvatarInput, FormInput, Label } from "arxatec-ui";
import type { ContactTag } from "@/types";
import { ContactTagsSelector } from "../../../contact_tags_selector";

interface Props {
  form: UseFormReturn<CreateContactSchemaType>;
  onSubmit: (data: CreateContactSchemaType) => void;
  contactId?: string;
  defaultTags?: ContactTag[];
}

export const Form = ({ form, onSubmit, contactId, defaultTags }: Props) => {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = form;

  const fullName = useWatch({
    control,
    name: "full_name",
    defaultValue: "",
  });

  const handleAvatarChange = (file: File | undefined) => {
    setValue("avatar", file);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-2 px-4">
        <AvatarInput
          fullName={fullName}
          onAvatarChange={handleAvatarChange}
          className="mt-4"
        />
        {contactId ? (
          <div className="flex flex-col gap-2 mt-2">
            <Label>
              Etiquetas
              <span className="text-xs text-muted-foreground font-normal">
                (Opcional)
              </span>
            </Label>
            <ContactTagsSelector
              contactId={contactId}
              defaultTags={defaultTags ?? []}
            />
          </div>
        ) : null}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <FormInput
            size="sm"
            label="Nombre y apellido"
            name="full_name"
            type="text"
            placeholder="Ej. Juan Perez"
            register={register}
            errors={errors}
          />
          <FormInput
            size="sm"
            label="Correo electrónico"
            name="email"
            type="email"
            placeholder="Ej. juan@gmail.com"
            register={register}
            errors={errors}
            optional
          />
          <FormInput
            size="sm"
            label="Documento de identidad"
            name="dni"
            type="text"
            placeholder="Ej. 12345678"
            register={register}
            errors={errors}
            optional
          />
          <FormInput
            size="sm"
            label="Número de contacto"
            name="phone"
            type="text"
            placeholder="Ej. +51 999999999"
            register={register}
            errors={errors}
            optional
          />
        </div>
      </div>
    </form>
  );
};
