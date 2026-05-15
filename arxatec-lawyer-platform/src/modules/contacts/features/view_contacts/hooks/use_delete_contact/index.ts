import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteContact } from "../../services";
import type { Contact } from "@/types";
import { useClientsParams } from "@/modules/contacts/hooks";

export const useDeleteContact = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useClientsParams();
  const { mutateAsync: deleteContactMutation, isPending } = useMutation({
    mutationFn: (id: string) => deleteContact(workspaceId!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
    onError: (error) => {
      toast.error("Error al eliminar el contacto.", {
        description: error.message,
      });
    },
  });

  const handleDeleteContact = async (contact: Contact) => {
    toast.promise(deleteContactMutation(contact.id), {
      loading: "Eliminando contacto...",
      success: "Contacto eliminado correctamente.",
    });
  };

  return { handleDeleteContact, isPending };
};
