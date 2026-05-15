import { useClientsParams } from "@/modules/contacts/hooks";
import {
  contactTagsQueryKey,
  getContactTags,
} from "@/modules/contacts/features/view_contacts/services";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { ContactTagFromApi } from "@/modules/contacts/features/view_contacts/services";
import {
  ContactTagsHeader,
  ContactTagsList,
  CreateContactTagDialog,
  DeleteContactTagDialog,
  EditContactTagDialog,
} from "./components";

export const ContactTagsSection = () => {
  const { workspaceId } = useClientsParams();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tagToEdit, setTagToEdit] = useState<ContactTagFromApi | null>(null);
  const [tagToDelete, setTagToDelete] = useState<ContactTagFromApi | null>(null);

  const tagsQuery = useQuery({
    queryKey: contactTagsQueryKey(workspaceId),
    queryFn: () => getContactTags(workspaceId!),
    enabled: !!workspaceId,
  });

  return (
    <div className="px-2 pb-2">
      <ContactTagsHeader
        onAddClick={() => setDialogOpen(true)}
        addDisabled={!workspaceId}
      />
      <CreateContactTagDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        workspaceId={workspaceId}
      />
      <EditContactTagDialog
        open={!!tagToEdit}
        onOpenChange={(open) => {
          if (!open) setTagToEdit(null);
        }}
        workspaceId={workspaceId}
        tag={tagToEdit}
      />
      <DeleteContactTagDialog
        open={!!tagToDelete}
        onOpenChange={(open) => {
          if (!open) setTagToDelete(null);
        }}
        workspaceId={workspaceId}
        tag={tagToDelete}
      />
      <ContactTagsList
        isPending={tagsQuery.isPending}
        isError={tagsQuery.isError}
        data={tagsQuery.data}
        onEditTag={setTagToEdit}
        onDeleteTag={setTagToDelete}
      />
    </div>
  );
};
