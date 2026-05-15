import { create } from "zustand";
import type { PlanCapacityReason } from "@/constants";

interface MigratePlanDialogStore {
  isOpen: boolean;
  reason?: PlanCapacityReason;
  open: (reason?: PlanCapacityReason) => void;
  close: () => void;
}

export const useMigratePlanDialog = create<MigratePlanDialogStore>((set) => ({
  isOpen: false,
  reason: undefined,
  open: (reason) => set({ isOpen: true, reason }),
  close: () => set({ isOpen: false, reason: undefined }),
}));
