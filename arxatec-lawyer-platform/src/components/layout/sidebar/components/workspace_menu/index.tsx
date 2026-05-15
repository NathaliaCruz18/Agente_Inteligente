import {
  AsyncBoundary,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  Skeleton,
  StatusMessage,
} from "arxatec-ui";
import { useSidebar } from "arxatec-ui/sidebar";
import { useState } from "react";
import { useWorkspace } from "@/hooks";
import {
  CreateWorkspaceButton,
  WorkspaceDropdownHeader,
  WorkspaceList,
  WorkspaceMenuItems,
  WorkspaceTrigger,
} from "./components";
const LoadingState = () => <Skeleton className="h-10 w-full" />;
const ErrorState = () => (
  <StatusMessage
    title="Error al cargar el workspace"
    description="Error al cargar el workspace, intenta nuevamente, si el problema persiste, contacta al soporte."
    size="sm"
  />
);
export const WorkspaceMenu = () => {
  const { open } = useSidebar();
  const { workspace: data, isPending, isError, workspaceId } = useWorkspace();
  const [openViewPlansSheet, setOpenViewPlansSheet] = useState(false);
  return (
    <AsyncBoundary
      isLoading={isPending}
      isError={isError}
      data={data}
      LoadingComponent={<LoadingState />}
      ErrorComponent={<ErrorState />}
    >
      {(workspace) => {
        if (!workspace) return null;

        return (
          <DropdownMenu>
            <WorkspaceTrigger workspace={workspace} />
            <DropdownMenuContent
              className="p-2 w-[250px]"
              side={open ? "top" : "right"}
            >
              <WorkspaceDropdownHeader
                workspace={workspace}
                workspaceId={workspaceId || undefined}
                onOpenPlans={() => setOpenViewPlansSheet(true)}
              />
              <DropdownMenuSeparator />
              <WorkspaceMenuItems
                workspaceId={workspaceId || undefined}
                currentPlanCode={workspace.planId ?? undefined}
                openViewPlansSheet={openViewPlansSheet}
                setOpenViewPlansSheet={setOpenViewPlansSheet}
              />
              <WorkspaceList />
              <CreateWorkspaceButton />
            </DropdownMenuContent>
          </DropdownMenu>
        );
      }}
    </AsyncBoundary>
  );
};
