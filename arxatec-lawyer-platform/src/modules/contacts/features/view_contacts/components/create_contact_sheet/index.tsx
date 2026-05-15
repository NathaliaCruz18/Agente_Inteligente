import {
  Button,
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  ScrollArea,
  SheetDescription,
  Separator,
  AsyncBoundary,
} from "arxatec-ui";
import { Form } from "./components";
import { ContactCustomFieldsSection } from "../custom_fields_section";
import { Loader2, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import type { CreateContactSchemaType } from "./types";
import { createContactSchema } from "./schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CREATE_CONTACT_DRAFT_QUERY_KEY,
  useCreateContactDraft,
  useCreateContactSheetDiscard,
  useSubmitContactDraft,
} from "./hooks";
import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useClientsParams } from "@/modules/contacts/hooks";
import { LoadingState } from "./components/loading_state";
import { ErrorState } from "./components/error_state";

interface Props {
  open: boolean;
  onClose: () => void;
}

export const CreateContactSheet: React.FC<Props> = ({ open, onClose }) => {
  const queryClient = useQueryClient();
  const { workspaceId } = useClientsParams();
  const form = useForm<CreateContactSchemaType>({
    resolver: zodResolver(createContactSchema),
    defaultValues: {
      full_name: "",
      email: "",
      phone: "",
      dni: "",
    },
  });

  const {
    draftData,
    isPendingDraft,
    isErrorDraft,
    contactDetail,
    draftContactIdRef,
  } = useCreateContactDraft(open, workspaceId);

  const customFieldsDirtyRef = useRef(false);

  useEffect(() => {
    if (open) customFieldsDirtyRef.current = false;
  }, [open]);

  const getShouldKeepDraftOnClose = useCallback(
    () => form.formState.isDirty || customFieldsDirtyRef.current,
    [form.formState.isDirty]
  );

  const { handleOpenChange, markSaved } = useCreateContactSheetDiscard({
    isOpen: open,
    workspaceId,
    queryClient,
    draftContactIdFromQuery: draftData?.contact_id,
    draftContactIdRef,
    getShouldKeepDraftOnClose,
    onClose,
  });

  const contactId =
    draftData?.contact_id ?? draftContactIdRef.current ?? undefined;

  const { onSubmit, isPending } = useSubmitContactDraft({
    contactId,
    onComplete: () => {
      markSaved();
      void queryClient.removeQueries({
        queryKey: [CREATE_CONTACT_DRAFT_QUERY_KEY],
      });
      form.reset({
        full_name: "",
        email: "",
        phone: "",
        dni: "",
      });
      onClose();
    },
  });

  useEffect(() => {
    if (!open || !contactDetail) return;
    form.reset({
      full_name: contactDetail.full_name ?? "",
      email: contactDetail.email ?? "",
      phone: contactDetail.phone ?? "",
      dni: contactDetail.dni ?? "",
      avatar: undefined,
    });
  }, [open, contactDetail, form]);

  const canSubmit = Boolean(contactId) && !isPendingDraft && !isErrorDraft;

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className="w-full max-w-[720px]! gap-0! space-y-0! pb-0! mb-0!">
        <SheetHeader>
          <SheetTitle>Crear contacto</SheetTitle>
          <SheetDescription className="sr-only">
            Crea un nuevo contacto para que se pueda asociar a un caso.
          </SheetDescription>
        </SheetHeader>
        <AsyncBoundary
          data={draftData}
          isError={isErrorDraft}
          isLoading={isPendingDraft}
          ErrorComponent={<ErrorState />}
          LoadingComponent={<LoadingState />}
        >
          {() => (
            <>
              <ScrollArea className="h-[calc(100vh-6.5rem)]">
                <div className=" pt-4 pb-4">
                  <Form
                    form={form}
                    onSubmit={onSubmit}
                    contactId={contactId}
                    defaultTags={contactDetail?.tags}
                  />
                  <Separator className="my-4" />
                  <ContactCustomFieldsSection contactId={contactId} />
                </div>
              </ScrollArea>
              <SheetFooter>
                <Button
                  disabled={isPending || !canSubmit}
                  onClick={form.handleSubmit(onSubmit)}
                  size="sm"
                >
                  {isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <UserPlus className="size-4" />
                  )}
                  {isPending ? "Creando..." : "Crear contacto"}
                </Button>
              </SheetFooter>
            </>
          )}
        </AsyncBoundary>
      </SheetContent>
    </Sheet>
  );
};
