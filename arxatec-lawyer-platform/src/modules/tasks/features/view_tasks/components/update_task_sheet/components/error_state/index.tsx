import { StatusMessage } from "arxatec-ui";
import { ListX } from "lucide-react";

export const ErrorState = () => (
  <div className="px-4 py-4 h-full w-full">
    <StatusMessage
      icon={ListX}
      title="Sucedió un error"
      description="Hubo un problema al cargar la tarea. Por favor, intenta nuevamente."
      classNameCard="w-full flex-col items-center justify-center h-full"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full"
      classNameTitle="text-center w-full"
    />
  </div>
);
