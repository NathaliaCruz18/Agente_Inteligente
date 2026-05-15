import { useMutation } from "@tanstack/react-query";
import type { ChangePasswordSchemaType } from "../../types";
import { changePassword } from "../../services";
import { toast } from "sonner";

export const useChangePassword = () => {
  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: (data: ChangePasswordSchemaType) => changePassword(data),
    onSuccess: () => {
      toast.success("Contraseña actualizada", {
        description: "Tu contraseña ha sido cambiada exitosamente.",
      });
    },
    onError: (error: Error) => {
      toast.error("Error al cambiar contraseña", {
        description: error.message,
      });
    },
  });

  const onSubmit = (data: ChangePasswordSchemaType) => {
    mutate(data);
  };

  return { onSubmit, isPending, isSuccess };
};
