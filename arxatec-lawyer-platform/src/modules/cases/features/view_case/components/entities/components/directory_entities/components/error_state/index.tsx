import { StatusMessage } from "arxatec-ui";
import { ServerCrash } from "lucide-react";

export const ErrorState = () => {
  return (
    <StatusMessage
      title="Ocurrió un error al cargar las entidades"
      description="Ocurrió un error al cargar las entidades, intenta nuevamente, si el problema persiste, contacta al soporte."
      icon={ServerCrash}
      classNameCard="w-full h-[calc(100vh-73px)] flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full"
      classNameTitle="text-center w-full"
    />
  );
};
