import { StatusMessage } from "arxatec-ui";
import { FileX } from "lucide-react";

export const ErrorState = () => {
  return (
    <StatusMessage
      title="Error al cargar el resumen"
      description="Ocurrió un error al cargar el resumen, intenta nuevamente, si el problema persiste, contacta al soporte."
      icon={FileX}
      classNameCard="w-full h-[calc(100vh-73px)] flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full"
      classNameTitle="text-center w-full"
    />
  );
};
