import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { restoreContact } from "../../services";
import type { Contact } from "@/types";
import { useClientsParams } from "@/modules/contacts/hooks";

export const useRestoreContact = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useClientsParams();
  const { mutateAsync: restoreContactMutation, isPending } = useMutation({
    mutationFn: (id: string) => restoreContact(workspaceId!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
    onError: (error) => {
      toast.error("Error al desarchivar el contacto.", {
        description: error.message,
      });
    },
  });

  const handleRestoreContact = async (contact: Contact) => {
    toast.promise(restoreContactMutation(contact.id), {
      loading: "Desarchivando contacto...",
      success: "Contacto desarchivado correctamente.",
    });
  };

  return { handleRestoreContact, isPending };
};
