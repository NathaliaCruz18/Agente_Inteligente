import { StatusMessage } from "arxatec-ui";
import { BookX } from "lucide-react";

export const ErrorState = () => {
  return (
    <StatusMessage
      title="Ocurrio un error al obtener las organizaciones"
      description="Ocurrió un error al obtener las organizaciones, intenta nuevamente, si el problema persiste, contacta al soporte."
      icon={BookX}
    />
  );
};
