import {
  createContactCustomField,
  type ContactCustomFieldPayload,
} from "@/modules/contacts/features/view_contacts/services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { invalidateContactCustomFieldsQueries } from "../invalidate_contact_custom_fields";

export interface UseCreateCustomFieldParams {
  workspaceId: string | undefined;
  contactId: string | undefined;
  onOpenChange: (open: boolean) => void;
}

export function useCreateCustomField({
  workspaceId,
  contactId,
  onOpenChange,
}: UseCreateCustomFieldParams) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ContactCustomFieldPayload) =>
      createContactCustomField(workspaceId!, contactId!, payload),
    onSuccess: () => {
      toast.success("Campo personalizado creado");
      invalidateContactCustomFieldsQueries(queryClient, workspaceId, contactId);
      onOpenChange(false);
    },
    onError: (e: Error) => {
      toast.error("No se pudo crear el campo", { description: e.message });
    },
  });
}
