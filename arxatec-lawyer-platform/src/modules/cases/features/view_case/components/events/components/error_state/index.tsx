import { StatusMessage } from "arxatec-ui";
import { CalendarX } from "lucide-react";

export const ErrorState = () => (
  <StatusMessage
    title="Error al cargar los eventos"
    description="Error al cargar los eventos, intenta nuevamente, si el problema persiste, contacta al soporte."
    color="rose"
    icon={CalendarX}
    classNameCard="w-full flex-col items-center justify-center h-[calc(100vh-73px)]"
    classNameIconCard="mx-auto"
    classNameDescription="text-center w-full"
    classNameTitle="text-center w-full"
  />
);
