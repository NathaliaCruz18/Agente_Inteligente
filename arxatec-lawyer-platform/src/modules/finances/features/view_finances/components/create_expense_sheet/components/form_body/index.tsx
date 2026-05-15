import {
  Label,
  ScrollArea,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  FormInput,
  DescriptionMarkdownEditor,
} from "arxatec-ui";
import { CaseSelect } from "@/components/shared";
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import type { FinanceExpense } from "@/types";
import {
  FinanceExpenseCategory,
  FinanceExpenseCategoryIcon,
  FinanceExpenseCategoryLabel,
} from "@/types";
import { MethodPaymentSelect, StatusSelect, DatePicker } from "../../../";
import { ExpenseAttachments } from "../../../update_expense_sheet/components";
import type { UpdateExpenseRequest } from "../../../../types";
import { cn } from "@/utilities";

interface CreateExpenseFormBodyProps {
  register: UseFormRegister<UpdateExpenseRequest>;
  control: Control<UpdateExpenseRequest>;
  errors: FieldErrors<UpdateExpenseRequest>;
  date: Date | undefined;
  onDateChange: (date: Date | undefined) => void;
  workspaceId: string | undefined;
  expenseId: string;
  folderId: string;
  expenseDetail: FinanceExpense | undefined;
  isSubmitPending: boolean;
}

export const CreateExpenseFormBody = ({
  register,
  control,
  errors,
  date,
  onDateChange,
  workspaceId,
  expenseId,
  folderId,
  expenseDetail,
  isSubmitPending,
}: CreateExpenseFormBodyProps) => (
  <ScrollArea className="flex-1 min-h-0">
    <div className="pb-4 pt-4 space-y-4">
      <div className="px-4 space-y-4">
        <FormInput
          name="amount"
          type="number"
          label="Monto"
          placeholder="Ej. 10.00"
          register={register}
          errors={errors}
          size="sm"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 items-start gap-2">
          <div className="flex flex-col w-full">
            <Label htmlFor="category" className="mb-2 block">
              Categoría
            </Label>
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger size="sm" className="w-full">
                    <SelectValue placeholder="Selecciona una categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {Object.values(FinanceExpenseCategory).map((category) => {
                        const Icon = FinanceExpenseCategoryIcon[category];
                        const label = FinanceExpenseCategoryLabel[category];
                        return (
                          <SelectItem key={category} value={category}>
                            <span className="flex items-center gap-2">
                              {Icon ? <Icon className="size-4" /> : null}
                              {label}
                            </span>
                          </SelectItem>
                        );
                      })}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.category && (
              <span className="text-sm text-red-500 mt-1">
                {errors.category.message}
              </span>
            )}
          </div>
          <MethodPaymentSelect<UpdateExpenseRequest>
            control={control}
            errors={errors}
            name="payment_method"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 items-start gap-2">
          <StatusSelect<UpdateExpenseRequest>
            control={control}
            errors={errors}
            name="status"
          />
          <DatePicker date={date} onDateChange={onDateChange} />
        </div>
        <CaseSelect
          name="case_id"
          isOptional
          control={control}
          errors={errors}
          tooltip="Puedes asociar un gasto a un caso específico, sin embargo, es opcional."
          size="sm"
        />
        <div className="grid gap-2">
          <Label className="flex items-center gap-2 text-sm font-medium">
            Descripción
            <span className="text-muted-foreground font-normal text-xs">
              (opcional)
            </span>
          </Label>
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <DescriptionMarkdownEditor
                value={field.value ?? ""}
                onChange={field.onChange}
                placeholder="Notas breves..."
                editorClassName="min-h-[450px] text-sm"
                className={cn(
                  "dark:bg-input/30 bg-card text-sm",
                  errors.description && "border-rose-500/10"
                )}
              />
            )}
          />
          {errors.description ? (
            <p className="text-sm text-rose-500">
              {errors.description.message}
            </p>
          ) : null}
        </div>
      </div>
      <Separator />
      <div className="px-4">
        <ExpenseAttachments
          workspaceId={workspaceId}
          expenseId={expenseId}
          existingFiles={expenseDetail?.files ?? []}
          folder_id={folderId}
          disabled={isSubmitPending}
        />
      </div>
    </div>
  </ScrollArea>
);
