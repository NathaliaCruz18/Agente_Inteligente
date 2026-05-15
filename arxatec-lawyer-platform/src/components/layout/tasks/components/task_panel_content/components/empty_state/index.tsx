import { StatusMessage } from "arxatec-ui";
import { LayoutList } from "lucide-react";

export const EmptyState = () => (
  <StatusMessage
    title="No hay espacios"
    description="No hay espacios, crea uno para empezar."
    color="white"
    size="sm"
    icon={LayoutList}
  />
);
