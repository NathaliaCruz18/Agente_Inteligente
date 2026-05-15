import { StatusMessage } from "arxatec-ui";
import { BanknoteX } from "lucide-react";

export const ErrorState = () => {
  return (
    <div className="px-4 py-4 h-full w-full">
      <StatusMessage
        title="Error al cargar los datos del gasto"
        description="Hubo un problema al cargar los datos del gasto. Por favor, intenta nuevamente."
        icon={BanknoteX}
        classNameCard="w-full flex-col items-center justify-center h-full"
        classNameIconCard="mx-auto"
        classNameDescription="text-center w-full"
        classNameTitle="text-center w-full"
      />
    </div>
  );
};
