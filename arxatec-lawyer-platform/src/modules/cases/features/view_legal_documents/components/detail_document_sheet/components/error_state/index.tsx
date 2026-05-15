import { StatusMessage } from "arxatec-ui";
import { FileX } from "lucide-react";

export const ErrorState = () => (
  <StatusMessage
    title="No se pudieron cargar los detalles"
    description="Vuelve a intentarlo. Si el error continúa, contacta con soporte."
    color="rose"
    icon={FileX}
  />
);
