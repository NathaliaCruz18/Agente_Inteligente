import { StatusMessage } from "arxatec-ui";
import { BookText } from "lucide-react";

export const EmptyState = () => {
  return (
    <StatusMessage
      title="No se encontraron casos"
      description="No se encontraron casos que un cliente haya creado, podrías volver dentro de un momento."
      color="white"
      icon={BookText}
      classNameCard="w-full flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full max-w-sm"
      classNameTitle="text-center w-full"
    />
  );
};
