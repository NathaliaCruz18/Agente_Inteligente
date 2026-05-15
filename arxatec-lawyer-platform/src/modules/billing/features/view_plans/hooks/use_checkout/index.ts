import { useMutation } from "@tanstack/react-query";
import { checkoutService } from "../../services";
import { useWorkspace } from "@/hooks";
import { toast } from "sonner";

export function useCheckout() {
  const { workspaceId } = useWorkspace();

  return useMutation({
    mutationFn: (priceId: string) =>
      checkoutService(workspaceId ?? "", priceId),
    onSuccess: (data) => {
      window.location.href = data.checkout_url;
    },
    onError: (error: any) => {
      console.error("Detalle de error en checkout:", error);

      // Extraemos el status y el mensaje, cubriendo diferentes estructuras
      // (por si el interceptor de Axios modifica la forma del error)
      const status = error?.response?.status || error?.status || error?.response?.data?.statusCode;
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Ocurrió un error al procesar la compra.";

      // Si tenemos un status, sabemos que el backend respondió
      if (status === 409) {
        toast.info(errorMessage, { duration: 5000 });
      } else if (status === 400) {
        toast.warning(errorMessage, { duration: 7000 });
      } else if (status) {
        toast.error(errorMessage);
      } else {
        toast.error("No se pudo conectar con el servidor.");
      }
    },
  });
}