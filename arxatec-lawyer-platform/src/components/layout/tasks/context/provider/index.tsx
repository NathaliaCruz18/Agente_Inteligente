import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { TaskLayoutContext } from "../context";
import type { TaskLayoutProviderProps } from "../types";
import { getSpaces } from "../../services";
import { useTasksParams } from "@/modules/tasks/hooks";

export const TaskLayoutProvider = ({
  children,
  initialValue = false,
}: TaskLayoutProviderProps) => {
  const [panelOpen, setPanelOpen] = useState<boolean>(initialValue);
  const userInteractedRef = useRef(false);
  const { workspaceId } = useTasksParams();
  const { data, isPending, isError } = useQuery({
    queryKey: ["spaces", workspaceId],
    queryFn: () => getSpaces(workspaceId!),
  });

  const togglePanel = () => {
    userInteractedRef.current = true;
    setPanelOpen((prev) => !prev);
  };

  return (
    <TaskLayoutContext.Provider
      value={{
        panelOpen,
        setPanelOpen,
        togglePanel,
        userInteractedRef,
        spacesData: data,
        spacesIsPending: isPending,
        spacesIsError: isError,
      }}
    >
      {children}
    </TaskLayoutContext.Provider>
  );
};
