import { updateContact } from "../../../update_contact_sheet/services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { CreateContactSchemaType } from "../../types";
import { useClientsParams } from "@/modules/contacts/hooks";

interface UseSubmitContactDraftParams {
  contactId: string | undefined;
  onComplete: () => void;
}

export function useSubmitContactDraft({
  contactId,
  onComplete,
}: UseSubmitContactDraftParams) {
  const { workspaceId } = useClientsParams();
  const queryClient = useQueryClient();

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: (data: FormData) => {
      if (!workspaceId || !contactId) {
        throw new Error("No hay cliente en borrador.");
      }
      return updateContact(workspaceId, contactId, data);
    },
  });

  const onSubmit = (data: CreateContactSchemaType) => {
    if (!contactId || !workspaceId) return;

    const formData = new FormData();
    if (data.avatar) {
      formData.append("avatar", data.avatar as File);
    }
    formData.append("full_name", data.full_name);
    formData.append("email", data.email ?? "");
    formData.append("phone", data.phone ?? "");
    formData.append("dni", data.dni ?? "");

    mutate(formData, {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: ["contacts"] });
        void queryClient.invalidateQueries({
          queryKey: ["contact", workspaceId, contactId],
        });
        toast.success("Contacto creado correctamente");
        onComplete();
      },
      onError: (error: Error) => {
        toast.error("Error al crear contacto", {
          description: error.message,
        });
      },
    });
  };

  return { onSubmit, isPending, isSuccess };
}
