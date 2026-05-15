import { DialogTitle } from "arxatec-ui";
import { DialogHeader, Separator, StatusMessage } from "arxatec-ui";
import { AlertCircle } from "lucide-react";

interface Props {
  copy: { subtitle: string; featureLabel: string };
}
export const ErrorState = ({ copy }: Props) => {
  return (
    <>
      <DialogHeader className="gap-1 px-4!">
        <p className="text-sm text-muted-foreground">{copy.subtitle}</p>
        <DialogTitle className="text-lg font-normal leading-snug">
          Actualiza a <span className="font-medium">Professional</span> para
          tener {copy.featureLabel}
        </DialogTitle>
      </DialogHeader>

      <Separator />

      <div className="px-4!">
        <StatusMessage
          title="Error al cargar los planes"
          description="Hubo un problema al cargar los planes. Por favor, intenta nuevamente, si el problema persiste, contacta al soporte."
          icon={AlertCircle}
          size="sm"
        />
      </div>
    </>
  );
};
