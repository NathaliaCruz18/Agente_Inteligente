import { StatusMessage } from "arxatec-ui";
import { NotebookPen } from "lucide-react";

export const ErrorState = () => {
  return (
    <StatusMessage
      title="Error al cargar las notas"
      description="Error al cargar las notas, intenta nuevamente, si el problema persiste, contacta al soporte."
      color="rose"
      icon={NotebookPen}
      classNameCard="w-full flex-col items-center justify-center h-[calc(100vh-73px)]"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full"
      classNameTitle="text-center w-full"
    />
  );
};
