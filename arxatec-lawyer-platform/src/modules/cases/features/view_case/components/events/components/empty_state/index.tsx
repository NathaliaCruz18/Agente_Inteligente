import { StatusMessage } from "arxatec-ui";
import { CalendarSearch } from "lucide-react";

export const EmptyState = () => (
  <StatusMessage
    title="No hay eventos"
    description="No hay eventos, podrías agregar uno en la página de calendario."
    color="white"
    icon={CalendarSearch}
    classNameCard="w-full flex-col items-center justify-center h-[calc(100vh-73px)]"
    classNameIconCard="mx-auto"
    classNameDescription="text-center w-full"
    classNameTitle="text-center w-full"
  />
);
