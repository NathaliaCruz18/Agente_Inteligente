import { StatusMessage } from "arxatec-ui";
import { UserX } from "lucide-react";

interface Props {
  error?: string;
}

export const ErrorState = ({ error }: Props) => (
  <StatusMessage
    title="Ocurrio un error al cargar el contacto"
    description={
      error ||
      "Ocurrió un error al cargar el contacto, intenta nuevamente, si el problema persiste, contacta al soporte."
    }
    color="rose"
    size="sm"
    icon={UserX}
  />
);
