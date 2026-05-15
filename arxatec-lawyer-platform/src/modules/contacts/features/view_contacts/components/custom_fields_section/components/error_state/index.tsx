import { StatusMessage } from "arxatec-ui";
import { AlertCircle } from "lucide-react";

export const ErrorState = () => {
  return (
    <StatusMessage
      title="Ocurrio un error al cargar los campos personalizados"
      description="Ocurrió un error al cargar los campos personalizados, intenta nuevamente, si el problema persiste, contacta al soporte."
      icon={AlertCircle}
      size="sm"
    />
  );
};
