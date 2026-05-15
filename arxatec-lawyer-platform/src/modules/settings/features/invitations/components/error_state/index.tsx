import { StatusMessage } from "arxatec-ui";
import { BookX } from "lucide-react";

export const ErrorState = () => (
  <StatusMessage
    title="Ocurrio un error al obtener las invitaciones"
    description="Ocurrio un error al obtener las invitaciones, intenta nuevamente, si el problema persiste, contacta al soporte."
    icon={BookX}
  />
);
