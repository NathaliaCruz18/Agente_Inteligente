import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "arxatec-ui";
import { convertTo12Hour } from "@/utilities/date";
import { memo } from "react";

interface ConfirmationUpdateDialogProps {
  open: boolean;
  newStartTime?: string;
  newEndTime?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmationUpdateDialog = memo<ConfirmationUpdateDialogProps>(
  ({ open, newStartTime, newEndTime, onConfirm, onCancel }) => {
    const handleOpenChange = (isOpen: boolean) => {
      if (!isOpen) {
        onCancel();
      }
    };

    const formatTimeRange = () => {
      if (!newStartTime || !newEndTime) {
        return "Al actualizar este evento, se modificarán las horas.";
      }

      return (
        <>
          El evento se reprogramará de{" "}
          <strong>{convertTo12Hour(newStartTime)}</strong> a{" "}
          <strong>{convertTo12Hour(newEndTime)}</strong> horas.
        </>
      );
    };

    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar actualización del evento</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {formatTimeRange()}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">
            <Button
              variant="outline"
              onClick={onCancel}
              size="sm"
              className="mt-2 sm:mt-0"
            >
              Cancelar
            </Button>
            <Button
              onClick={onConfirm}
              size="sm"
              className="bg-primary hover:bg-primary/90"
            >
              Confirmar actualización
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }
);

ConfirmationUpdateDialog.displayName = "ConfirmationUpdateDialog";
