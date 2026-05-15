import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { updateExpenseSchema } from "../../../../schemas";
import type { UpdateExpenseRequest } from "../../../../types";
import {
  FinanceExpenseCategory,
  FinancePaymentMethod,
} from "@/types";

export function useCreateExpenseForm(isOpen: boolean) {
  const [date, setDate] = useState<Date | undefined>(new Date());

  const form = useForm<UpdateExpenseRequest>({
    resolver: zodResolver(updateExpenseSchema),
    defaultValues: {
      category: FinanceExpenseCategory.MISC as string,
      payment_method: FinancePaymentMethod.OTHER as string,
    },
  });

  const { reset } = form;

  const resetWizard = useCallback(() => {
    reset({
      category: FinanceExpenseCategory.MISC as string,
      payment_method: FinancePaymentMethod.OTHER as string,
    });
    setDate(new Date());
  }, [reset]);

  useEffect(() => {
    if (!isOpen) {
      resetWizard();
    }
  }, [isOpen, resetWizard]);

  return {
    ...form,
    date,
    setDate,
    resetWizard,
  };
}
