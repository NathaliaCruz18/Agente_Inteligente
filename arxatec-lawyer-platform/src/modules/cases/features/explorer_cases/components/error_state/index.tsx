import { StatusMessage } from "arxatec-ui";
import { BookX } from "lucide-react";

export const ErrorState = () => {
  return (
    <StatusMessage
      title="Ocurrio un error al cargar los casos"
      description="Ocurrió un error al cargar los casos, intenta nuevamente, si el problema persiste, contacta al soporte."
      color="rose"
      icon={BookX}
      classNameCard="w-full flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full max-w-sm"
      classNameTitle="text-center w-full"
    />
  );
};
