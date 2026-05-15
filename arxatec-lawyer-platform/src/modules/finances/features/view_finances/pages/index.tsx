import {
  CreateIncomeSheet,
  CreateExpenseSheet,
  TableSummary,
} from "../components";
import { Button } from "arxatec-ui";
import { useTitle } from "@/hooks";
import { useEffect, useState } from "react";
import { BanknoteArrowDown, BanknoteArrowUp } from "lucide-react";

export default function ViewFinancesPage() {
  const [openIncomeSheet, setOpenIncomeSheet] = useState(false);
  const [openExpenseSheet, setOpenExpenseSheet] = useState(false);
  const { changeTitle } = useTitle();

  useEffect(() => {
    changeTitle("Finanzas - Arxatec");
  }, []);
  return (
    <div className="w-full p-4 h-full flex flex-col">
      <div className="flex items-center flex-wrap justify-between gap-2 mb-2 w-full md:w-auto">
        <h2 className="text-base font-normal text-primary">Finanzas</h2>
        <div className="flex items-center gap-2 flex-wrap justify-center w-full md:w-auto">
          <Button
            className="w-full md:w-auto"
            variant="secondary"
            size="sm"
            onClick={() => setOpenExpenseSheet(true)}
          >
            <BanknoteArrowDown className="size-4" />
            Registrar gasto
          </Button>
          <Button
            className="w-full md:w-auto"
            size="sm"
            onClick={() => setOpenIncomeSheet(true)}
          >
            <BanknoteArrowUp className="size-4" />
            Registrar ingreso
          </Button>
        </div>
      </div>

      <TableSummary />

      <CreateIncomeSheet
        isOpen={openIncomeSheet}
        onClose={() => setOpenIncomeSheet(false)}
      />
      <CreateExpenseSheet
        isOpen={openExpenseSheet}
        onClose={() => setOpenExpenseSheet(false)}
      />
    </div>
  );
}
