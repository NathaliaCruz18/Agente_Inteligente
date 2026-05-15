import { Button, SheetFooter } from "arxatec-ui";
import { useState, type BaseSyntheticEvent } from "react";
import { Loader2, Save, Trash2 } from "lucide-react";
import { DeleteIncomeDialog } from "../../../delete_income_dialog";

interface UpdateIncomeSubmitFooterProps {
  isPending: boolean;
  onSubmit: (e?: BaseSyntheticEvent) => Promise<void>;
  id: string;
  onClose: () => void;
}

export const UpdateIncomeSubmitFooter = ({
  isPending,
  onSubmit,
  id,
  onClose,
}: UpdateIncomeSubmitFooterProps) => {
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
          {isPending ? "Actualizando..." : "Actualizar ingreso"}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={() => setOpenDeleteDialog(true)}
        >
          <Trash2 className="size-4" />
          Eliminar ingreso
        </Button>
      </SheetFooter>
      <DeleteIncomeDialog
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
