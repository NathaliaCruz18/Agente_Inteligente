import { StatusMessage } from "arxatec-ui";
import { BanknoteX } from "lucide-react";

export const ErrorState = () => (
  <div className="px-4 py-4 h-full w-full">
    <StatusMessage
      title="Error al preparar el formulario"
      description="No se pudo iniciar el borrador de ingreso. Vuelve a intentarlo."
      icon={BanknoteX}
      classNameCard="w-full flex-col items-center justify-center h-full"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full"
      classNameTitle="text-center w-full"
    />
  </div>
);
