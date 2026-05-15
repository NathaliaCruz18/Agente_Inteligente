import { AsyncBoundary, Sheet, SheetContent } from "arxatec-ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { updateExpenseSchema } from "../../schemas";
import type { UpdateExpenseRequest } from "../../types";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getExpense } from "../../services";
import { useFinancesParams } from "@/modules/finances/hooks";
import { useUpdateExpense } from "./hooks";
import { DiscardUnsavedDialog } from "../discard_unsaved_dialog";
import {
  ErrorState,
  LoadingState,
  UpdateExpenseFormBody,
  UpdateExpenseSheetHeader,
  UpdateExpenseSubmitFooter,
} from "./components";

function startOfDayMs(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

export const UpdateExpenseSheet = ({ isOpen, onClose, id }: Props) => {
  const { workspaceId } = useFinancesParams();
  const {
    data,
    isPending: isPendingGet,
    isError: isErrorGet,
  } = useQuery({
    queryKey: ["expense-detail", id],
    queryFn: async () => getExpense(workspaceId!, id),
    enabled: !!workspaceId && !!id,
  });
  const [date, setDate] = useState<Date | undefined>(undefined);
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm<UpdateExpenseRequest>({
    resolver: zodResolver(updateExpenseSchema),
  });

  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [dateBaseline, setDateBaseline] = useState<"unset" | "none" | number>(
    "unset"
  );
  const baselineCapturedForIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmDiscardOpen(false);
      baselineCapturedForIdRef.current = null;
      setDateBaseline("unset");
      return;
    }
    if (!data || isPendingGet || isErrorGet) return;
    if (baselineCapturedForIdRef.current === id) return;
    baselineCapturedForIdRef.current = id;
    if (data.date) {
      setDateBaseline(startOfDayMs(new Date(data.date)));
    } else {
      setDateBaseline("none");
    }
  }, [isOpen, data, isPendingGet, isErrorGet, id]);

  const dateDirty =
    dateBaseline !== "unset" &&
    (dateBaseline === "none"
      ? date !== undefined
      : date === undefined || startOfDayMs(date) !== dateBaseline);

  const hasUnsavedEdits =
    Boolean(data) && !isPendingGet && !isErrorGet && (isDirty || dateDirty);

  const { updateExpense, isPending } = useUpdateExpense({
    workspaceId,
    expenseId: id,
    onUpdateSuccess: () => {
      reset();
      setDate(undefined);
      onClose();
    },
  });

  const onSubmit = (data: UpdateExpenseRequest) => {
    const payload = {
      ...data,
      date: date,
    };
    void updateExpense(payload);
  };

  useEffect(() => {
    if (data && !isPendingGet && !isErrorGet) {
      reset({
        amount: data.amount,
        category: data.category,
        payment_method: data.payment_method || undefined,
        status: data.status,
        case_id: data.case_id || undefined,
        description: data.description || undefined,
        date: data.date ? new Date(data.date) : undefined,
      });
      if (data.date) {
        setDate(new Date(data.date));
      }
    }
  }, [data, isPendingGet, isErrorGet, reset]);

  const revertToServer = () => {
    if (!data) return;
    reset({
      amount: data.amount,
      category: data.category,
      payment_method: data.payment_method || undefined,
      status: data.status,
      case_id: data.case_id || undefined,
      description: data.description || undefined,
      date: data.date ? new Date(data.date) : undefined,
    });
    if (data.date) {
      setDate(new Date(data.date));
    } else {
      setDate(undefined);
    }
  };

  const handleSheetOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      if (hasUnsavedEdits) {
        setConfirmDiscardOpen(true);
        return;
      }
      onClose();
    }
  };

  const handleConfirmDiscard = () => {
    setConfirmDiscardOpen(false);
    revertToServer();
    onClose();
  };

  return (
    <>
      <DiscardUnsavedDialog
        open={confirmDiscardOpen}
        onOpenChange={setConfirmDiscardOpen}
        onConfirmDiscard={handleConfirmDiscard}
        title="¿Cerrar sin guardar el gasto?"
        description="Tienes cambios sin guardar en este gasto. Si cierras ahora, se descartarán."
      />
      <Sheet open={isOpen} onOpenChange={handleSheetOpenChange}>
        <SheetContent className="max-w-[720px]! w-full p-0 flex flex-col h-dvh gap-0!">
          <UpdateExpenseSheetHeader />
          <AsyncBoundary
            isError={isErrorGet}
            isLoading={isPendingGet}
            data={data}
            ErrorComponent={<ErrorState />}
            LoadingComponent={<LoadingState />}
          >
            {(expense) => (
              <>
                <UpdateExpenseFormBody
                  register={register}
                  control={control}
                  errors={errors}
                  date={date}
                  onDateChange={setDate}
                  workspaceId={workspaceId}
                  expenseId={id}
                  expense={expense}
                  isSubmitPending={isPending}
                />
                <UpdateExpenseSubmitFooter
                  isPending={isPending}
                  onSubmit={handleSubmit(onSubmit)}
                  id={id}
                  onClose={onClose}
                />
              </>
            )}
          </AsyncBoundary>
        </SheetContent>
      </Sheet>
    </>
  );
};
