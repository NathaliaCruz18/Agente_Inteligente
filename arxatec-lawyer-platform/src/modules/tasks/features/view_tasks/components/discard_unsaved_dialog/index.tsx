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
}

export const DiscardUnsavedDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  onConfirmDiscard,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cerrar sin guardar</DialogTitle>
          <DialogDescription>
            ¿Quieres cerrar sin guardar los cambios en esta tarea? Si no
            guardas, los cambios se perderán.
          </DialogDescription>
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
            Cerrar sin guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
