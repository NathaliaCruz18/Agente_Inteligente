import { StatusMessage } from "arxatec-ui";
import { AlertCircle } from "lucide-react";

export const ErrorState = () => (
  <div className="space-y-3">
    <StatusMessage
      title="No se pudieron generar sugerencias"
      description="Comprueba tu conexión e inténtalo de nuevo."
      icon={AlertCircle}
      color="rose"
      size="sm"
      classNameCard="w-full flex-col items-center justify-center py-6 px-2 h-[380px]"
      classNameIconCard="mx-auto"
      classNameTitle="text-center w-full"
      classNameDescription="text-center w-full max-w-sm"
    />
  </div>
);
