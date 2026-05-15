import {
  type ContactCustomFieldPayload,
  updateContactCustomField,
} from "@/modules/contacts/features/view_contacts/services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { invalidateContactCustomFieldsQueries } from "../invalidate_contact_custom_fields";

export interface UseUpdateCustomFieldParams {
  workspaceId: string | undefined;
  contactId: string | undefined;
  onOpenChange?: (open: boolean) => void;
  /** Si es false, no se llama a onOpenChange al guardar (p. ej. edición inline). @default true */
  closeSheetOnSuccess?: boolean;
  onUpdated?: () => void;
}

export function useUpdateCustomField({
  workspaceId,
  contactId,
  onOpenChange,
  closeSheetOnSuccess = true,
  onUpdated,
}: UseUpdateCustomFieldParams) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      fieldId,
      payload,
    }: {
      fieldId: string;
      payload: ContactCustomFieldPayload;
    }) => updateContactCustomField(workspaceId!, contactId!, fieldId, payload),
    onSuccess: () => {
      toast.success("Campo actualizado");
      invalidateContactCustomFieldsQueries(queryClient, workspaceId, contactId);
      if (closeSheetOnSuccess) {
        onOpenChange?.(false);
      }
      onUpdated?.();
    },
    onError: (e: Error) => {
      toast.error("No se pudo actualizar el campo", {
        description: e.message,
      });
    },
  });
}
