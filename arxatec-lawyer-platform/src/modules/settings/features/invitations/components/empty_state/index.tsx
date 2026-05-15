import { StatusMessage } from "arxatec-ui";
import { BookCheck } from "lucide-react";

export const EmptyState = () => (
  <StatusMessage
    title="No tienes invitaciones"
    description="No tienes invitaciones a una organización, cuando recibas una invitación, aparecerán aquí."
    icon={BookCheck}
    color="white"
  />
);
