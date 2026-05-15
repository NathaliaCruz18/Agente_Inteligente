import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "arxatec-ui";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmDiscard: () => void;
  title?: string;
  description?: string;
  discardLabel?: string;
}

const DEFAULT_TITLE = "Cerrar sin guardar";
const DEFAULT_DESCRIPTION =
  "¿Quieres cerrar sin guardar los cambios? Si no guardas, los cambios se perderán.";
const DEFAULT_DISCARD_LABEL = "Cerrar sin guardar";

export const DiscardUnsavedDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  onConfirmDiscard,
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  discardLabel = DEFAULT_DISCARD_LABEL,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Seguir editando
          </Button>
          <Button size="sm" variant="destructive" onClick={onConfirmDiscard}>
            {discardLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
