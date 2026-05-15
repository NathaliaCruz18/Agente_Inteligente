import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  ScrollArea,
  FormInput,
  FormSelect,
  Label,
  DescriptionMarkdownEditor,
} from "arxatec-ui";
import type { ContactCustomFieldItem } from "@/types";
import type { ContactCustomFieldPayload } from "@/modules/contacts/features/view_contacts/services";
import { useUpdateCustomField } from "../../hooks";
import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  customFieldFormSchema,
  type CustomFieldFormValues,
} from "../../schemas";
import { FIELD_TYPE_OPTIONS } from "../../constants";
import { CustomFieldTypeIcon } from "../custom_field_type_icon";
import { Loader2, Save } from "lucide-react";
import { useClientsParams } from "@/modules/contacts/hooks";
import { cn } from "@/utilities";

function toPayload(values: CustomFieldFormValues): ContactCustomFieldPayload {
  const desc = values.description?.trim();
  return {
    type: values.type,
    title: values.title.trim(),
    description: desc === undefined || desc === "" ? undefined : desc,
  };
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  field: ContactCustomFieldItem | null;
  contactId: string | undefined;
}

export const UpdateCustomFieldFormDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  field,
  contactId,
}) => {
  const { workspaceId } = useClientsParams();
  const updateMutation = useUpdateCustomField({
    workspaceId,
    contactId,
    onOpenChange,
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<CustomFieldFormValues>({
    resolver: zodResolver(customFieldFormSchema),
    defaultValues: {
      type: "text",
      title: "",
      description: "",
    },
  });

  useEffect(() => {
    if (!open || !field) return;
    reset({
      type: field.type,
      title: field.title,
      description: field.description ?? "",
    });
  }, [open, field, reset]);

  const selectOptions = useMemo(
    () => FIELD_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
    []
  );

  const onValidSubmit = (values: CustomFieldFormValues) => {
    if (!workspaceId || !contactId || !field) return;
    updateMutation.mutate({
      fieldId: field.id,
      payload: toPayload(values),
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full max-w-md! gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>Editar campo personalizado</SheetTitle>
          <SheetDescription className="sr-only">
            Modifica el tipo, título y valor del campo personalizado del
            contacto.
          </SheetDescription>
        </SheetHeader>
        <form
          id="update-custom-field-sheet-form"
          onSubmit={handleSubmit(onValidSubmit)}
        >
          <ScrollArea className="h-[calc(100vh-6.5rem)]">
            <div className="space-y-3 pt-4 pb-4 px-4">
              <FormSelect
                size="sm"
                label="Tipo"
                name="type"
                control={control}
                options={selectOptions}
                errors={errors}
                children={(option: { value: string; label: string }) => (
                  <span className="flex items-center gap-2">
                    <CustomFieldTypeIcon
                      type={option.value as ContactCustomFieldItem["type"]}
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                    {option.label}
                  </span>
                )}
              />
              <FormInput
                size="sm"
                label="Título"
                name="title"
                register={register}
                errors={errors}
                placeholder="Ej. Empresa"
              />
              <div className="grid gap-2">
                <Label className="flex items-center gap-2 text-sm font-medium">
                  Descripción
                  <span className="text-muted-foreground font-normal text-xs">
                    (opcional)
                  </span>
                </Label>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <DescriptionMarkdownEditor
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      placeholder="Notas breves..."
                      editorClassName="min-h-[450px] text-sm"
                      className={cn(
                        "dark:bg-input/30 bg-card text-sm",
                        errors.description && "border-rose-500/10"
                      )}
                    />
                  )}
                />
                {errors.description ? (
                  <p className="text-sm text-rose-500">
                    {errors.description.message}
                  </p>
                ) : null}
              </div>
            </div>
          </ScrollArea>
        </form>
        <SheetFooter>
          <Button
            type="submit"
            form="update-custom-field-sheet-form"
            size="sm"
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {updateMutation.isPending
              ? "Actualizando campo..."
              : "Actualizar campo"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
