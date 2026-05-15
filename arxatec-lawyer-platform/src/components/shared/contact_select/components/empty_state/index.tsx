import { StatusMessage } from "arxatec-ui";
import { BookOpenText } from "lucide-react";

export const EmptyState = () => {
  return (
    <StatusMessage
      title="No se encontró ningún contacto"
      description="No hay resultados. Intenta buscar por nombre del cliente."
      color="white"
      icon={BookOpenText}
      classNameCard="w-full flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full max-w-sm"
      classNameTitle="text-center w-full"
    />
  );
};
