import { Button, SheetFooter } from "arxatec-ui";
import type { BaseSyntheticEvent } from "react";
import { BanknoteArrowDown, Loader2 } from "lucide-react";

interface CreateExpenseSubmitFooterProps {
  isPending: boolean;
  isDraftPending: boolean;
  isDraftError: boolean;
  onSubmit: (e?: BaseSyntheticEvent) => Promise<void>;
}

export const CreateExpenseSubmitFooter = ({
  isPending,
  isDraftPending,
  isDraftError,
  onSubmit,
}: CreateExpenseSubmitFooterProps) => (
  <SheetFooter>
    <Button
      type="submit"
      size="sm"
      disabled={isPending || isDraftPending || isDraftError}
      className="w-full"
      onClick={onSubmit}
    >
      {isPending ? (
        <Loader2 className="animate-spin" />
      ) : (
        <BanknoteArrowDown />
      )}
      {isPending ? "Creando..." : "Crear gasto"}
    </Button>
  </SheetFooter>
);
