import { StatusMessage } from "arxatec-ui";
import { UserSearch } from "lucide-react";

export const EmptyState = () => {
  return (
    <StatusMessage
      title="No tienes entidades aún"
      description="Haz clic en 'Agregar entidad' para crear tu primera entidad"
      color="white"
      icon={UserSearch}
      classNameCard="w-full h-[calc(100vh-73px)] flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full"
      classNameTitle="text-center w-full"
    />
  );
};
