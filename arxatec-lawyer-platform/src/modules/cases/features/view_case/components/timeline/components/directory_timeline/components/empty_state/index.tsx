import { StatusMessage } from "arxatec-ui";
import { ClockPlus } from "lucide-react";

export const EmptyState = () => {
  return (
    <StatusMessage
      title="No hay situaciones registradas todavía"
      description="Haz clic en 'Agregar situación' para crear tu primera situación"
      color="white"
      icon={ClockPlus}
      classNameCard="w-full h-[calc(100vh-73px)] flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full"
      classNameTitle="text-center w-full"
    />
  );
};
