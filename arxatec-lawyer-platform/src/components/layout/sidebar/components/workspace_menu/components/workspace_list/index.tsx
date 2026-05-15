import {
  AsyncBoundary,
  Avatar,
  AvatarFallback,
  AvatarImage,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  Skeleton,
  StatusMessage,
} from "arxatec-ui";
import { getInitials } from "@/utilities";
import { getWorkspaces } from "@/services";
import { useQuery } from "@tanstack/react-query";
import { useChangeWorkspace, useWorkspaceId } from "@/hooks";
import type { WorkspaceResume } from "@/types";

const ErrorState = () => (
  <StatusMessage
    title="Error al cargar las organizaciones"
    description="Error al cargar las organizaciones, intenta nuevamente, si el problema persiste, contacta al soporte."
    size="sm"
  />
);

const LoadingState = () => <Skeleton className="h-10 w-full" />;

export const WorkspaceList: React.FC = () => {
  const { workspaceId } = useWorkspaceId();
  const { changeWorkspace } = useChangeWorkspace();
  const { data, isPending, isError } = useQuery({
    queryKey: ["workspaces"],
    queryFn: () => getWorkspaces(),
    retry: false,
  });
  return (
    <>
      {data && data.length > 1 && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>
            <p className="text-xs font-medium text-muted-foreground">
              Cambiar organización
            </p>
          </DropdownMenuLabel>
        </>
      )}

      <AsyncBoundary
        isLoading={isPending}
        isError={isError}
        data={data}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState />}
      >
        {(workspaces) => (
          <>
            <div className="flex flex-col">
              {workspaces.map((item: WorkspaceResume) => {
                if (!workspaceId || item.id === workspaceId) return null;
                return (
                  <button
                    key={item.id}
                    onClick={() =>
                      changeWorkspace({
                        id: item.id,
                        name: item.name,
                        avatar: item.avatar,
                      })
                    }
                    className="hover:bg-accent/50 transition-all rounded-md flex items-center gap-2 p-1"
                  >
                    <Avatar className="size-7">
                      {item.avatar && <AvatarImage src={item.avatar} />}
                      <AvatarFallback>{getInitials(item.name)}</AvatarFallback>
                    </Avatar>
                    <p className="text-sm">{item.name}</p>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </AsyncBoundary>
    </>
  );
};
