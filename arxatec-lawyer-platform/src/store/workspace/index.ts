import type { WorkspaceState } from "@/types";
import { create } from "zustand";

interface WorkspaceStore {
  workspace: WorkspaceState | null;
  setWorkspace: (workspace: WorkspaceState) => void;
  deleteWorkspace: () => void;
}

export const useWorkspaceStore = create<WorkspaceStore>((set) => ({
  workspace: null,
  setWorkspace: (workspace: WorkspaceState) => set({ workspace }),
  deleteWorkspace: () => set({ workspace: null }),
}));
