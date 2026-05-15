import { StatusMessage } from "arxatec-ui";
import { FolderX } from "lucide-react";

export const ErrorState = () => (
  <StatusMessage
    title="Error al cargar los espacios"
    description="Error al cargar los espacios, intenta nuevamente, si el problema persiste, contacta al soporte."
    size="sm"
    icon={FolderX}
  />
);
