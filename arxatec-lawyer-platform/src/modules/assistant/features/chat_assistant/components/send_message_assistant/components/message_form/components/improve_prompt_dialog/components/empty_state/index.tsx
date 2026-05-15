import { StatusMessage } from "arxatec-ui";
import { Sparkles } from "lucide-react";

export const EmptyState = () => (
  <StatusMessage
    title="No hay sugerencias disponibles"
    description="Intenta redactar tu consulta con más detalle y vuelve a generar opciones."
    icon={Sparkles}
    color="white"
    size="sm"
    classNameCard="w-full flex-col items-center justify-center py-6 px-2 h-[380px]"
    classNameIconCard="mx-auto"
    classNameTitle="text-center w-full"
    classNameDescription="text-center w-full max-w-sm"
  />
);
