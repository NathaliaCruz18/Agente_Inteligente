import { StatusMessage } from "arxatec-ui";
import { BookX } from "lucide-react";

interface Props {
  error?: string;
}

export const ErrorState = ({ error }: Props) => {
  return (
    <StatusMessage
      title="Ocurrió un error al cargar los clientes"
      description={
        error ||
        "Ocurrió un error al cargar los clientes. Intenta nuevamente; si el problema persiste, contacta al soporte."
      }
      color="rose"
      icon={BookX}
      classNameCard="w-full flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full max-w-sm"
      classNameTitle="text-center w-full"
    />
  );
};
