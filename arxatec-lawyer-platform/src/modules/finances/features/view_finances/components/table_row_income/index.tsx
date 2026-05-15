import {
  Badge,
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  TableCell,
  TableRow,
} from "arxatec-ui";
import type { FinanceItem } from "../../types";
import {
  FinanceIncomeCategoryIcon,
  FinanceIncomeCategoryLabel,
  FinancePaymentMethodIcon,
  FinancePaymentMethodLabel,
  FinanceStatusIcon,
  FinanceStatusLabel,
  FinanceTypeColors,
  FinanceTypeIcon,
  FinanceTypeLabel,
} from "@/types";
import { cn } from "@/utilities";
import { Ellipsis, Minus, PencilIcon, Trash2 } from "lucide-react";
import { useState } from "react";
import { DeleteIncomeDialog } from "../delete_income_dialog";
import { TableFinanceDescriptionCell } from "../table_finance_description_cell";
import { UpdateIncomeSheet } from "../update_income_sheet";
import { formatCurrency } from "../../utils";

interface Props {
  finance: FinanceItem;
}

export const TableRowIncome: React.FC<Props> = ({ finance }) => {
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openEditSheet, setOpenEditSheet] = useState(false);
  const [tallDescription, setTallDescription] = useState(false);

  const CategoryIcon = FinanceIncomeCategoryIcon[finance.category] || Minus;
  const PaymentMethodIcon =
    FinancePaymentMethodIcon[finance.payment_method] || Minus;
  const StatusIcon = FinanceStatusIcon[finance.status] || Minus;
  const TypeIcon = FinanceTypeIcon[finance.type] || Minus;

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <TableRow key={finance.id} onClick={() => setOpenEditSheet(true)}>
            <TableCell className={cn(tallDescription && "align-top")}>
              {formatCurrency(finance.amount)}
            </TableCell>
            <TableCell className={cn(tallDescription && "align-top")}>
              <Badge
                className={cn(
                  "w-full py-1",
                  FinanceTypeColors[finance.type]?.background,
                  FinanceTypeColors[finance.type]?.foreground
                )}
              >
                <span className="flex items-center gap-2">
                  <TypeIcon className="size-3" />
                  {FinanceTypeLabel[finance.type] || finance.type}
                </span>
              </Badge>
            </TableCell>
            <TableCell className={cn(tallDescription && "align-top")}>
              <Badge variant="secondary" className="w-full py-1">
                <span className="flex items-center gap-2">
                  <StatusIcon className="size-4" />
                  {FinanceStatusLabel[finance.status] || finance.status}
                </span>
              </Badge>
            </TableCell>
            <TableCell className={cn(tallDescription && "align-top")}>
              <Badge variant="secondary" className="w-full py-1">
                <span className="flex items-center gap-2">
                  <CategoryIcon className="size-4" />
                  {FinanceIncomeCategoryLabel[finance.category] ||
                    finance.category}
                </span>
              </Badge>
            </TableCell>
            <TableCell className={cn(tallDescription && "align-top")}>
              <Badge variant="secondary" className="w-full py-1">
                <span className="flex items-center gap-2">
                  <PaymentMethodIcon className="size-4" />
                  {FinancePaymentMethodLabel[finance.payment_method] ||
                    finance.payment_method}
                </span>
              </Badge>
            </TableCell>

            <TableCell className={cn(tallDescription && "align-top")}>
              <TableFinanceDescriptionCell
                description={finance.description}
                onTallDescriptionChange={setTallDescription}
              />
            </TableCell>

            <TableCell
              className={cn("w-[50px]", tallDescription && "align-top")}
            >
              <DropdownMenu>
                <DropdownMenuTrigger
                  asChild
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                >
                  <Button
                    variant="secondary"
                    size="icon"
                    className="flex mx-auto size-7"
                  >
                    <Ellipsis className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setOpenEditSheet(true)}>
                    <PencilIcon className="w-4 h-4" />
                    <span>Editar ingreso</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenDeleteDialog(true);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Eliminar ingreso</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={() => setOpenEditSheet(true)}>
            <PencilIcon className="w-4 h-4" />
            <span>Editar ingreso</span>
          </ContextMenuItem>
          <ContextMenuItem
            variant="destructive"
            onClick={() => setOpenDeleteDialog(true)}
          >
            <Trash2 className="w-4 h-4" />
            <span>Eliminar ingreso</span>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <DeleteIncomeDialog
        id={finance.id}
        isOpen={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
      />
      <UpdateIncomeSheet
        isOpen={openEditSheet}
        onClose={() => setOpenEditSheet(false)}
        id={finance.id}
      />
    </>
  );
};
