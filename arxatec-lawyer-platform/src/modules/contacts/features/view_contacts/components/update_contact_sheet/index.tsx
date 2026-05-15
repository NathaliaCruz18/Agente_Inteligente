import {
  AsyncBoundary,
  Button,
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  ScrollArea,
  SheetDescription,
  Separator,
} from "arxatec-ui";
import { ErrorState, Form, LoadingState } from "./components";
import { ContactCustomFieldsSection } from "../custom_fields_section";
import { useQuery } from "@tanstack/react-query";
import { getContact } from "./services";
import { ArchiveIcon, Loader2, Save } from "lucide-react";
import { useUpdateContact } from "./hooks";
import { useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateContactSchema } from "./schemas";
import type { UpdateContactSchemaType } from "./types";
import { useClientsParams } from "@/modules/contacts/hooks";
import { useArchiveContact } from "../../hooks";
import type { Contact } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  id: string;
}

export const UpdateContactSheet: React.FC<Props> = ({ open, onClose, id }) => {
  const { workspaceId } = useClientsParams();
  const { data, isPending, isError } = useQuery({
    queryKey: ["contact", workspaceId, id],
    queryFn: () => getContact(workspaceId!, id as string),
    enabled: !!id,
  });

  const { handleArchiveContact } = useArchiveContact();

  const onHandleArchiveContact = (contact: Contact) => {
    handleArchiveContact(contact);
    onClose();
  };

  const form = useForm<UpdateContactSchemaType>({
    resolver: zodResolver(updateContactSchema),
  });

  const {
    onSubmit,
    isPending: isPendingSubmit,
    isSuccess,
    reset,
  } = useUpdateContact(id);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [onClose, reset]);

  useEffect(() => {
    if (isSuccess) {
      handleClose();
    }
  }, [isSuccess, handleClose]);

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);
  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) handleClose();
      }}
    >
      <SheetContent className="w-full max-w-[720px]! gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>Detalle del contacto</SheetTitle>
          <SheetDescription className="sr-only">
            Edita los datos del contacto para que se actualicen en el sistema.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-6.5rem)]">
          <div className="pb-4">
            <AsyncBoundary
              isLoading={isPending}
              isError={isError}
              data={data}
              LoadingComponent={<LoadingState />}
              ErrorComponent={<ErrorState />}
            >
              {(data) => (
                <>
                  <Form form={form} onSubmit={onSubmit} defaultValues={data} />
                  <Separator className="my-4" />
                  <ContactCustomFieldsSection
                    contactId={open ? id : undefined}
                  />
                </>
              )}
            </AsyncBoundary>
          </div>
        </ScrollArea>
        <SheetFooter>
          <Button
            disabled={isPendingSubmit}
            size="sm"
            onClick={form.handleSubmit(onSubmit)}
          >
            {isPendingSubmit ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {isPendingSubmit ? "Actualizando..." : "Actualizar contacto"}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onHandleArchiveContact(data!)}
          >
            <ArchiveIcon className="size-4" />
            Archivar contacto
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
