import { deleteContactCustomField } from "@/modules/contacts/features/view_contacts/services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { invalidateContactCustomFieldsQueries } from "../invalidate_contact_custom_fields";

export interface UseDeleteCustomFieldParams {
  workspaceId: string | undefined;
  contactId: string | undefined;
  onFieldsChanged?: () => void;
}

export function useDeleteCustomField({
  workspaceId,
  contactId,
  onFieldsChanged,
}: UseDeleteCustomFieldParams) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (fieldId: string) =>
      deleteContactCustomField(workspaceId!, contactId!, fieldId),
    onSuccess: () => {
      toast.success("Campo personalizado eliminado correctamente.");
      invalidateContactCustomFieldsQueries(queryClient, workspaceId, contactId);
      onFieldsChanged?.();
    },
    onError: () => {
      toast.error("No se pudo eliminar el campo personalizado.");
    },
  });
}
