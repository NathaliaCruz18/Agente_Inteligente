import { Button, SheetFooter } from "arxatec-ui";
import { useState, type BaseSyntheticEvent } from "react";
import { Loader2, Save, Trash2 } from "lucide-react";
import { DeleteExpenseDialog } from "../../../delete_expense_dialog";

interface UpdateExpenseSubmitFooterProps {
  isPending: boolean;
  onSubmit: (e?: BaseSyntheticEvent) => Promise<void>;
  id: string;
  onClose: () => void;
}

export const UpdateExpenseSubmitFooter = ({
  isPending,
  onSubmit,
  id,
  onClose,
}: UpdateExpenseSubmitFooterProps) => {
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  return (
    <>
      <SheetFooter>
        <Button
          type="submit"
          disabled={isPending}
          className="w-full"
          onClick={onSubmit}
          size="sm"
        >
          {isPending ? <Loader2 className="animate-spin" /> : <Save />}
          {isPending ? "Actualizando..." : "Actualizar gasto"}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={() => setOpenDeleteDialog(true)}
        >
          <Trash2 className="size-4" />
          Eliminar gasto
        </Button>
      </SheetFooter>
      <DeleteExpenseDialog
        id={id}
        isOpen={openDeleteDialog}
        onClose={() => {
          setOpenDeleteDialog(false);
          onClose();
        }}
      />
    </>
  );
};
