import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { updateIncome as updateIncomeApi } from "../../../../services";
import type { UpdateIncomeRequest } from "../../../../types";

export interface UseUpdateIncomeParams {
  workspaceId: string | undefined;
  incomeId: string;
  onUpdateSuccess?: () => void;
}

export const useUpdateIncome = ({
  workspaceId,
  incomeId,
  onUpdateSuccess,
}: UseUpdateIncomeParams) => {
  const queryClient = useQueryClient();
  const [isUpdating, setIsUpdating] = useState(false);

  const updateIncome = async (data: UpdateIncomeRequest) => {
    if (!workspaceId) return;

    setIsUpdating(true);
    try {
      await updateIncomeApi(workspaceId, data, incomeId);

      await queryClient.invalidateQueries({ queryKey: ["finances-summary"] });
      await queryClient.invalidateQueries({
        queryKey: ["income-detail", incomeId],
      });
      toast.success("Ingreso actualizado con éxito");
      onUpdateSuccess?.();
    } catch (error) {
      console.error(error);
      toast.error("Error al actualizar el ingreso");
    } finally {
      setIsUpdating(false);
    }
  };

  return {
    updateIncome,
    isPending: isUpdating,
  };
};
