import type { QueryClient } from "@tanstack/react-query";
import { contactCustomFieldsQueryKey } from "@/modules/contacts/features/view_contacts/services";

export function invalidateContactCustomFieldsQueries(
  queryClient: QueryClient,
  workspaceId: string | undefined,
  contactId: string | undefined
): void {
  void queryClient.invalidateQueries({
    queryKey: contactCustomFieldsQueryKey(workspaceId, contactId),
  });
  void queryClient.invalidateQueries({
    queryKey: ["contact", workspaceId, contactId],
  });
}
