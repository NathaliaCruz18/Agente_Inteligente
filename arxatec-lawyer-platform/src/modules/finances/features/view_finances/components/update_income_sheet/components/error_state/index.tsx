import { StatusMessage } from "arxatec-ui";
import { BanknoteX } from "lucide-react";

export const ErrorState = () => (
  <StatusMessage
    title="No se pudo cargar los datos del ingreso"
    description="Vuelve a intentarlo, si el error persiste, contacta con soporte."
    icon={BanknoteX}
    size="sm"
  />
);
