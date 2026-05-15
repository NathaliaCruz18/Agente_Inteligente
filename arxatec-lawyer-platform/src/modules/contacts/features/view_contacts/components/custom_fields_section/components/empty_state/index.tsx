import { StatusMessage } from "arxatec-ui";
import { UserCog } from "lucide-react";

export const EmptyState = () => {
  return (
    <StatusMessage
      size="sm"
      color="white"
      title="No hay campos personalizados"
      description="Agrega campos personalizados para tu contacto."
      icon={UserCog}
    />
  );
};
