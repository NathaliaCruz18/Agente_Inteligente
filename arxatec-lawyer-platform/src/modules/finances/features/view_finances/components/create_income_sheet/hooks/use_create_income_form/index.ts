import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { updateIncomeSchema } from "../../../../schemas";
import type { UpdateIncomeRequest } from "../../../../types";
import {
  FinanceIncomeCategory,
  FinancePaymentMethod,
} from "@/types";

export function useCreateIncomeForm(isOpen: boolean) {
  const [date, setDate] = useState<Date | undefined>(new Date());

  const form = useForm<UpdateIncomeRequest>({
    resolver: zodResolver(updateIncomeSchema),
    defaultValues: {
      payment_method: FinancePaymentMethod.OTHER as string,
      category: FinanceIncomeCategory.OTHER as string,
    },
  });

  const { reset } = form;

  const resetWizard = useCallback(() => {
    reset({
      payment_method: FinancePaymentMethod.OTHER as string,
      category: FinanceIncomeCategory.OTHER as string,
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
