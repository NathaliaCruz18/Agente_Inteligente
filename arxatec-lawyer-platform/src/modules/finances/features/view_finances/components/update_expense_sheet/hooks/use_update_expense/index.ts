import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { updateExpense as updateExpenseApi } from "../../../../services";
import type { UpdateExpenseRequest } from "../../../../types";

export interface UseUpdateExpenseParams {
  workspaceId: string | undefined;
  expenseId: string;
  onUpdateSuccess?: () => void;
}

export const useUpdateExpense = ({
  workspaceId,
  expenseId,
  onUpdateSuccess,
}: UseUpdateExpenseParams) => {
  const queryClient = useQueryClient();
  const [isUpdating, setIsUpdating] = useState(false);

  const updateExpense = async (data: UpdateExpenseRequest) => {
    if (!workspaceId) return;

    setIsUpdating(true);
    try {
      await updateExpenseApi(workspaceId, data, expenseId);

      await queryClient.invalidateQueries({ queryKey: ["finances-summary"] });
      await queryClient.invalidateQueries({
        queryKey: ["expense-detail", expenseId],
      });
      toast.success("Gasto actualizado con éxito");
      onUpdateSuccess?.();
    } catch (error) {
      console.error(error);
      toast.error("Error al actualizar el gasto");
    } finally {
      setIsUpdating(false);
    }
  };

  return {
    updateExpense,
    isPending: isUpdating,
  };
};
