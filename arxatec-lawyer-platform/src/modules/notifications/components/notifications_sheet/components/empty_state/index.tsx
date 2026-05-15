import { StatusMessage } from "arxatec-ui";
import { BellMinus } from "lucide-react";

export const EmptyState = () => {
  return (
    <div className="px-4 py-4">
      <StatusMessage
        size="sm"
        color="white"
        icon={BellMinus}
        title="Tus notificaciones están vacías"
        description="Tu bandeja de notificaciones está vacía. Cuando tengas nuevas notificaciones, podrás verlas aquí."
      />
    </div>
  );
};
