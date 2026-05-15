import { StatusMessage } from "arxatec-ui";
import { UserX } from "lucide-react";

interface Props {
  error?: string;
}

export const ErrorState = ({ error }: Props) => {
  return (
    <StatusMessage
      title="Ocurrio un error al cargar los casos"
      description={
        error ||
        "Ocurrió un error al cargar los casos, intenta nuevamente, si el problema persiste, contacta al soporte."
      }
      color="rose"
      icon={UserX}
      classNameCard="w-full h-full flex-col items-center justify-center"
      classNameIconCard="mx-auto"
      classNameDescription="text-center w-full max-w-sm"
      classNameTitle="text-center w-full"
    />
  );
};
