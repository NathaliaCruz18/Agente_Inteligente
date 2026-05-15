import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  ScrollArea,
} from "arxatec-ui";
import {
  CreateExpenseSheet,
  CreateIncomeSheet,
  TableSummary,
} from "@/modules/finances/features/view_finances/components";
import { RouteHelpers } from "@/routes/routes";
import {
  Banknote,
  BanknoteArrowDown,
  BanknoteArrowUp,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useCaseParams } from "@/modules/cases/hooks";

export const Finances = () => {
  const { caseId, workspaceId } = useCaseParams();
  const [openIncomeSheet, setOpenIncomeSheet] = useState(false);
  const [openExpenseSheet, setOpenExpenseSheet] = useState(false);
  return (
    <>
      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap w-full md:w-auto">
        <div>
          <h2 className="text-base font-normal text-primary">Mis finanzas</h2>
        </div>
        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
          <Link
            to={RouteHelpers.viewFinances(workspaceId!)}
            className="w-full md:w-auto block"
          >
            <Button variant="outline" size="sm" className="w-full md:w-auto">
              <Banknote />
              Ir a mis finanzas
            </Button>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild className="w-full md:w-auto">
              <Button size="sm" className="w-full md:w-auto">
                <Plus />
                Nuevo registro
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setOpenIncomeSheet(true)}>
                <BanknoteArrowUp />
                Registrar ingreso
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setOpenExpenseSheet(true)}>
                <BanknoteArrowDown />
                Registrar gasto
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <ScrollArea className="[&>[data-slot=scroll-area-viewport]>div]:h-full h-[calc(100vh-73px)]">
        <div className="flex flex-col min-h-0 flex-1 h-full ">
          <TableSummary caseId={caseId} />
        </div>
      </ScrollArea>
      <CreateIncomeSheet
        isOpen={openIncomeSheet}
        onClose={() => setOpenIncomeSheet(false)}
      />
      <CreateExpenseSheet
        isOpen={openExpenseSheet}
        onClose={() => setOpenExpenseSheet(false)}
      />
    </>
  );
};
