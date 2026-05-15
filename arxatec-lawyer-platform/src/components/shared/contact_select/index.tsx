import { Button, Label, InfoTooltip } from "arxatec-ui";
import { useState, useEffect } from "react";
import { ChevronsUpDown, Plus, XCircle } from "lucide-react";
import { SelectContactTableSheet } from "./components";
import {
  type Control,
  type FieldErrors,
  type FieldValues,
  type Path,
  Controller,
} from "react-hook-form";
import { cn } from "@/utilities";
import { useQuery } from "@tanstack/react-query";
import { getContact } from "./services";
import type { Contact } from "@/types/contacts";
import { useWorkspace } from "@/hooks";
import { CreateContactSheet } from "@/modules/contacts/features/view_contacts/components";

interface Props<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  errors: FieldErrors<TFieldValues>;
  defaultValue?: string;
  name?: keyof TFieldValues;
  isOptional?: boolean;
  tooltip?: string;
}

export const ContactSelect = <TFieldValues extends FieldValues>({
  control,
  errors,
  defaultValue,
  name,
  isOptional = false,
  tooltip,
}: Props<TFieldValues>) => {
  const { workspaceId } = useWorkspace();
  const fieldName = (name ?? "contact_id") as Path<TFieldValues>;
  const [sheetOpen, setSheetOpen] = useState(false);
  const [openCreateContactSheet, setOpenCreateContactSheet] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  const id = defaultValue as string | undefined;
  const {
    data: contact,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["contact", workspaceId, id],
    queryFn: () => getContact(workspaceId!, id as string),
    enabled: !!id,
  });

  useEffect(() => {
    if (contact) {
      setSelectedContact(contact);
    }
  }, [contact]);

  return (
    <div className="grid gap-2 w-full">
      <Label htmlFor={String(fieldName)} className="flex items-center gap-2">
        Contacto asociado{" "}
        {isOptional && (
          <span className="text-xs text-muted-foreground font-normal">
            (Opcional)
          </span>
        )}
        {tooltip && <InfoTooltip info={tooltip} />}
      </Label>
      <Controller
        name={fieldName}
        control={control}
        render={({ field }) => (
          <>
            <div className="flex flex-col gap-1 w-full">
              <div className="flex items-center gap-2 min-w-0 w-full">
                <Button
                  size="sm"
                  type="button"
                  variant="outline"
                  aria-expanded={sheetOpen}
                  onClick={() => setSheetOpen(true)}
                  disabled={!!id && isPending}
                  className={cn(
                    "min-w-0 flex-1 justify-between bg-card",
                    errors[fieldName] && "border-rose-500/10 border"
                  )}
                >
                  {field.value && selectedContact ? (
                    <p>{selectedContact.full_name}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Seleccionar contacto...
                    </p>
                  )}
                  <ChevronsUpDown className="opacity-50" />
                </Button>
                <Button
                  size="sm"
                  type="button"
                  variant="outline"
                  className="shrink-0 w-fit"
                  onClick={() => setOpenCreateContactSheet(true)}
                >
                  <Plus className="size-4" />
                </Button>
              </div>
              {field.value && selectedContact && (
                <Button
                  size="sm"
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    field.onChange(undefined);
                    setSelectedContact(null);
                  }}
                >
                  <XCircle />
                  Desasociar contacto
                </Button>
              )}
            </div>
            {errors[fieldName] && (
              <p className="text-rose-500 text-sm mt-1">
                {(errors[fieldName]?.message as string) || ""}
              </p>
            )}
            {isError && !selectedContact && (
              <p className="text-rose-500 text-sm mt-1">
                {(error as Error)?.message || "Error al cargar el contacto"}
              </p>
            )}
            <SelectContactTableSheet
              open={sheetOpen}
              onOpenChange={setSheetOpen}
              onSelectContact={(contactId, contactData) => {
                field.onChange(contactId ?? undefined);
                setSelectedContact(contactData);
              }}
              defaultValue={defaultValue}
            />
          </>
        )}
      />
      <CreateContactSheet
        open={openCreateContactSheet}
        onClose={() => setOpenCreateContactSheet(false)}
      />
    </div>
  );
};
