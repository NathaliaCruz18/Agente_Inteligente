import {
  contactCustomFieldsQueryKey,
  getContactCustomFields,
} from "@/modules/contacts/features/view_contacts/services";
import { useQuery } from "@tanstack/react-query";

export interface UseCustomFieldParams {
  workspaceId: string | undefined;
  contactId: string | undefined;
}

export function useCustomField({ workspaceId, contactId }: UseCustomFieldParams) {
  const canUse = Boolean(workspaceId && contactId);

  return useQuery({
    queryKey: contactCustomFieldsQueryKey(workspaceId, contactId),
    queryFn: () => getContactCustomFields(workspaceId!, contactId!),
    enabled: canUse,
  });
}
