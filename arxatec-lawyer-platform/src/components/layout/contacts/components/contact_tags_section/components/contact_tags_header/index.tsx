import { Button, InfoTooltip } from "arxatec-ui";
import { Plus } from "lucide-react";

interface Props {
  onAddClick: () => void;
  addDisabled: boolean;
}

export const ContactTagsHeader: React.FC<Props> = ({
  onAddClick,
  addDisabled,
}) => {
  return (
    <div className="flex items-center gap-2 justify-between">
      <div className="flex items-center gap-2">
        <h2 className="text-xs tracking-wide text-muted-foreground uppercase">
          Etiquetas
        </h2>
        <InfoTooltip info="Puedes agregar etiquetas a tus contactos para organizarlos mejor." />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="size-7"
        disabled={addDisabled}
        onClick={onAddClick}
      >
        <Plus className="size-4" />
      </Button>
    </div>
  );
};
