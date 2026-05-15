import { StatusMessage } from "arxatec-ui";
import { AlertCircle } from "lucide-react";

export const ErrorState = () => {
  return (
    <StatusMessage
      title="Error al cargar los planes"
      description="Hubo un problema al cargar los planes. Por favor, intenta nuevamente, si el problema persiste, contacta al soporte."
      icon={AlertCircle}
      classNameCard="w-full flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full"
      classNameTitle="text-center w-full"
    />
  );
};
