import { StatusMessage } from "arxatec-ui";
import { UserX } from "lucide-react";

interface Props {
  error?: string;
}

export const ErrorState = ({ error }: Props) => {
  return (
    <StatusMessage
      title="Ocurrió un error"
      description={
        error ||
        "Ocurrió un error al cargar los detalles del cliente. Intenta nuevamente; si el problema persiste, contacta al soporte."
      }
      color="rose"
      size="sm"
      icon={UserX}
    />
  );
};
