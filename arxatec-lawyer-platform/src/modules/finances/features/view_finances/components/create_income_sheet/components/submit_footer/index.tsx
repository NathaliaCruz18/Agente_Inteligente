import { Button, SheetFooter } from "arxatec-ui";
import type { BaseSyntheticEvent } from "react";
import { BanknoteArrowUp, Loader2 } from "lucide-react";

interface CreateIncomeSubmitFooterProps {
  isPending: boolean;
  isDraftPending: boolean;
  isDraftError: boolean;
  onSubmit: (e?: BaseSyntheticEvent) => Promise<void>;
}

export const CreateIncomeSubmitFooter = ({
  isPending,
  isDraftPending,
  isDraftError,
  onSubmit,
}: CreateIncomeSubmitFooterProps) => (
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
        <BanknoteArrowUp />
      )}
      {isPending ? "Creando..." : "Crear ingreso"}
    </Button>
  </SheetFooter>
);
