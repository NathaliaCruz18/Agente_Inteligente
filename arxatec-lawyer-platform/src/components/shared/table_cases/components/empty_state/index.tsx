import { StatusMessage } from "arxatec-ui";
import { BookOpenText } from "lucide-react";

export const EmptyState = () => {
  return (
    <StatusMessage
      title="No se encontraron casos"
      description="Si quieres crear un caso, puedes hacerlo en el botón que se encuentra en la parte superior derecha."
      color="white"
      icon={BookOpenText}
      classNameCard="w-full h-full flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full max-w-sm"
      classNameTitle="text-center w-full"
    />
  );
};
