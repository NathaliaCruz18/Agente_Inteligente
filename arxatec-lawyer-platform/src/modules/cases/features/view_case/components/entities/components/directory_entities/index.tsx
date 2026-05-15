import { useQuery } from "@tanstack/react-query";
import { getEntities } from "./services";
import { useCaseParams } from "@/modules/cases/hooks";
import { AsyncBoundary, PaginationController } from "arxatec-ui";
import { LoadingState, ErrorState, EmptyState } from "./components";
import { CardEntity } from "./components/card_entity";
import { useState } from "react";

export const DirectoryEntities = () => {
  const { workspaceId, caseId } = useCaseParams();
  const [page, setPage] = useState(1);
  const { data, isPending, isError } = useQuery({
    queryKey: ["entities", workspaceId, caseId, page],
    queryFn: () => getEntities(workspaceId!, caseId!, page),
    enabled: !!workspaceId && !!caseId,
  });

  return (
    <AsyncBoundary
      isLoading={isPending}
      isError={isError}
      data={data?.entities}
      LoadingComponent={<LoadingState />}
      ErrorComponent={<ErrorState />}
      EmptyComponent={<EmptyState />}
    >
      {(entities) => (
        <div className="py-0">
          <div className="columns-1 md:columns-2 xl:columns-3 2xl:columns-4 gap-2">
            {entities.map((entity) => (
              <div key={entity.id} className="mb-2 break-inside-avoid">
                <CardEntity entity={entity} />
              </div>
            ))}
          </div>
          <div className="mt-4">
            <PaginationController
              setPage={setPage}
              pagination={
                data?.pagination ?? {
                  page: 1,
                  limit: 20,
                  total: 0,
                  total_pages: 1,
                }
              }
            />
          </div>
        </div>
      )}
    </AsyncBoundary>
  );
};
