import { StatusMessage } from "arxatec-ui";
import { Notebook } from "lucide-react";

export const EmptyState = () => {
  return (
    <StatusMessage
      title="No tienes notas aún"
      description="Haz clic en 'Agregar nota' para crear tu primera nota"
      color="white"
      icon={Notebook}
      classNameCard="w-full flex-col items-center justify-center h-[calc(100vh-73px)]"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full"
      classNameTitle="text-center w-full"
    />
  );
};
