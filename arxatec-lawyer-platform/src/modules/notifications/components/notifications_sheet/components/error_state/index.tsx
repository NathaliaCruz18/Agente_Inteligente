import { StatusMessage } from "arxatec-ui";
import { BellOff } from "lucide-react";

export const ErrorState = () => {
  return (
    <div className="px-4 py-4">
      <StatusMessage
        size="sm"
        icon={BellOff}
        title="Error al obtener las notificaciones"
        description="Por favor, intenta nuevamente más tarde. Si el problema persiste, contacta al soporte."
      />
    </div>
  );
};
