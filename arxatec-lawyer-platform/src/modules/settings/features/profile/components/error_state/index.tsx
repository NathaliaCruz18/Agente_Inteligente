import { StatusMessage } from "arxatec-ui";
import { UserX } from "lucide-react";

export const ErrorState = () => (
  <StatusMessage
    title="Sucedio un error al obtener la información"
    description="Por favor, intenta de nuevo. Si el error persiste, por favor, contacta al soporte."
    icon={UserX}
  />
);
