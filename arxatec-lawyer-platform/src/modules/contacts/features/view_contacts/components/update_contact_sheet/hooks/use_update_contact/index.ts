import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateContact } from "../../services";
import { toast } from "sonner";
import type { UpdateContactSchemaType } from "../../types";
import { useClientsParams } from "@/modules/contacts/hooks";

export const useUpdateContact = (id: string) => {
  const { workspaceId } = useClientsParams();
  const {
    mutate: updateContactMutation,
    isPending,
    isSuccess,
    reset,
  } = useMutation({
    mutationFn: (data: FormData) => updateContact(workspaceId!, id, data),
  });
  const queryClient = useQueryClient();

  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["contacts"] });
    queryClient.invalidateQueries({
      queryKey: ["contact", workspaceId, id],
    });
    toast.success("Contacto editado correctamente");
  };

  const onError = (error: Error) => {
    toast.error("Error al editar contacto", {
      description: error.message,
    });
  };

  const onSubmit = (data: UpdateContactSchemaType) => {
    const updateContactFormData = new FormData();
    if (data.remove_avatar) {
      updateContactFormData.append("remove_avatar", "true");
    }
    if (data.avatar) {
      updateContactFormData.append("avatar", data.avatar as File);
    }
    updateContactFormData.append("full_name", data.full_name);
    updateContactFormData.append("email", data.email ?? "");
    updateContactFormData.append("phone", data.phone ?? "");
    updateContactFormData.append("dni", data.dni ?? "");

    updateContactMutation(updateContactFormData, {
      onSuccess,
      onError,
    });
  };

  return { onSubmit, isPending, isSuccess, reset };
};
