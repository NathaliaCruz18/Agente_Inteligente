import { StatusMessage } from "arxatec-ui";
import { Building2 } from "lucide-react";

interface Props {
  error?: string;
}

export const ErrorState = ({ error }: Props) => (
  <StatusMessage
    title="Ocurrió un error al cargar la entidad"
    description={
      error ||
      "Ocurrió un error al cargar la entidad, intenta nuevamente, si el problema persiste, contacta al soporte."
    }
    color="rose"
    icon={Building2}
  />
);
