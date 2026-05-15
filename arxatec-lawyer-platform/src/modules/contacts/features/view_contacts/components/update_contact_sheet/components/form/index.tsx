import { useWatch, type UseFormReturn } from "react-hook-form";
import type { UpdateContactSchemaType } from "../../types";
import { AvatarInput, Button, FormInput, Label } from "arxatec-ui";
import type { Contact } from "@/types/contacts";
import { useEffect, useState } from "react";
import { BookIcon } from "lucide-react";
import { CasesByContactSheet } from "../../../cases_by_contact_sheet";
import { ContactTagsSelector } from "../../../contact_tags_selector";

interface Props {
  form: UseFormReturn<UpdateContactSchemaType>;
  onSubmit: (data: UpdateContactSchemaType) => void;
  defaultValues: Contact;
}

export const Form: React.FC<Props> = ({ defaultValues, form, onSubmit }) => {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = form;
  const [openCases, setOpenCases] = useState(false);
  const fullName = useWatch({
    control,
    name: "full_name",
    defaultValue: defaultValues.full_name ?? "",
  });

  const handleAvatarChange = (file: File | undefined) => {
    setValue("avatar", file);
    setValue("remove_avatar", !file);
  };

  useEffect(() => {
    reset({
      full_name: defaultValues.full_name ?? "",
      email: defaultValues.email ?? "",
      dni: defaultValues.dni ?? "",
      phone: defaultValues.phone ?? "",
      remove_avatar: false,
    });
  }, [defaultValues]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="px-4">
      <div className="flex flex-col gap-2">
        <AvatarInput
          fullName={fullName}
          onAvatarChange={handleAvatarChange}
          className="mt-4"
          defaultAvatar={defaultValues.profile_image || undefined}
        />

        <div className="flex flex-col gap-2 mt-2">
          <Label>
            Etiquetas
            <span className="text-xs text-muted-foreground font-normal">
              (Opcional)
            </span>
          </Label>
          <ContactTagsSelector
            contactId={defaultValues.id}
            defaultTags={defaultValues.tags ?? []}
          />
        </div>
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

        <Button
          variant="outline"
          size="sm"
          type="button"
          className="w-full mt-2"
          onClick={() => setOpenCases(true)}
        >
          <BookIcon className="size-4" /> Ver casos asociados
        </Button>
      </div>
      <CasesByContactSheet
        open={openCases}
        onClose={() => setOpenCases(false)}
        id={defaultValues.id}
      />
    </form>
  );
};
