import { StatusMessage } from "arxatec-ui";
import { UserX } from "lucide-react";

export const ErrorState = () => {
  return (
    <StatusMessage
      title="Ocurrio un error al cargar el cliente"
      description="Ocurrió un error al cargar el cliente, intenta nuevamente, si el problema persiste, contacta al soporte."
      color="rose"
      icon={UserX}
      classNameCard="w-full flex-col items-center justify-center h-[calc(100vh-73px)]"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full"
      classNameTitle="text-center w-full"
    />
  );
};
