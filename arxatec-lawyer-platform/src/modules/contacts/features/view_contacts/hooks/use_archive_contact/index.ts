import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { archiveContact } from "../../services";
import type { Contact } from "@/types";
import { useClientsParams } from "@/modules/contacts/hooks";

export const useArchiveContact = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useClientsParams();
  const { mutateAsync: archiveContactMutation, isPending } = useMutation({
    mutationFn: (id: string) => archiveContact(workspaceId!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
    onError: (error) => {
      toast.error("Error al archivar contacto.", {
        description: error.message,
      });
    },
  });

  const handleArchiveContact = async (contact: Contact) => {
    toast.promise(archiveContactMutation(contact.id), {
      loading: "Archivando contacto...",
      success: "Contacto archivado correctamente.",
    });
  };

  return { handleArchiveContact, isPending };
};
