import { useQuery } from "@tanstack/react-query";
import { getStorageQuota } from "../../services";
import { AsyncBoundary, Progress, Skeleton, StatusMessage } from "arxatec-ui";
import { formatBytes } from "@/utilities";
import { CloudOff } from "lucide-react";
import { useDocumentsParams } from "@/modules/documents/hooks";

const ErrorState = () => (
  <StatusMessage
    title="Sucedio un error"
    description="Parece que sucedio un error al obtener el almacenamiento, vuelve a intentar pronto."
    icon={CloudOff}
    size="sm"
  ></StatusMessage>
);

const LoadingState = () => <Skeleton className="w-full h-20 rounded-md" />;

export const StorageQuota = () => {
  const { workspaceId } = useDocumentsParams();
  const { data, isPending, isError } = useQuery({
    queryKey: ["storage-quota"],
    queryFn: async () => getStorageQuota(workspaceId!),
  });

  return (
    <div className="mt-auto pt-4">
      <AsyncBoundary
        isLoading={isPending}
        isError={isError}
        data={data}
        ErrorComponent={<ErrorState />}
        LoadingComponent={<LoadingState />}
      >
        {(data) => {
          const usedStorage = Number(data.storage_used);
          const limitStorage = Number(data.storage_limit);
          const percentage = (usedStorage / limitStorage) * 100;

          return (
            <div className="bg-accent rounded-md p-4">
              <h3 className="text-sm text-foreground mb-2">Almacenamiento</h3>
              <Progress value={percentage} className="w-full mb-2 h-[6px]" />
              <p className="text-muted-foreground text-sm mt-1">
                {formatBytes(usedStorage)} de {formatBytes(limitStorage)} usados
              </p>
            </div>
          );
        }}
      </AsyncBoundary>
    </div>
  );
};
