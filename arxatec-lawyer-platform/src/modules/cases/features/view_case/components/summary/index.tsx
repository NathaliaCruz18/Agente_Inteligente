import {
  AsyncSelect,
  AsyncBoundary,
  Button,
  Card,
  CardContent,
  ScrollArea,
} from "arxatec-ui";
import { useGetOrCreateSummary } from "./hooks/use_get_or_create_summary";
import { useGetSummary } from "./hooks/use_get_summary";
import { marked } from "marked";
import { RefreshCcwDot } from "lucide-react";
import { ErrorState, LoadingState, EmptyState } from "./components";

export const Summary = () => {
  const {
    summaries,
    summaryId,
    setSummaryId,
    createAndSelectSummary,
    isPendingList,
    isErrorList,
    isCreatingSummary,
  } = useGetOrCreateSummary();

  const {
    data: summary,
    isPending: isPendingSummary,
    isError: isErrorSummary,
  } = useGetSummary(summaryId ?? "");

  const isPending = isPendingList || isPendingSummary;
  const isError = isErrorList || isErrorSummary;

  const summaryOptions = (summaries ?? []).map((summaryItem) => ({
    id: summaryItem.id,
    name: `Version ${summaryItem.version}`,
  }));

  const handleCreateAndSelectSummary = async () => {
    await createAndSelectSummary();
  };

  return (
    <>
      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap w-full md:w-auto">
        <div>
          <h2 className="text-base font-normal text-primary">
            Resumen ejecutivo
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <AsyncSelect
            showAllOption={false}
            className="w-[150px] bg-background"
            onChange={setSummaryId}
            isError={isErrorList}
            isLoading={isPendingList}
            placeholder="Selecciona una version"
            value={summaryId}
            options={summaryOptions}
            emptyLabel="No hay versiones disponibles"
            size="sm"
          />
          <Button
            variant="outline"
            size="sm"
            disabled={isPendingList || isCreatingSummary}
            onClick={() => void handleCreateAndSelectSummary()}
          >
            <RefreshCcwDot className="size-4" />
            Actualizar resumen
          </Button>
        </div>
      </div>
      {!summaryId ? (
        <EmptyState />
      ) : (
        <AsyncBoundary
          key={summaryId}
          isLoading={isPending}
          isError={isError}
          data={summary}
          LoadingComponent={<LoadingState />}
          ErrorComponent={<ErrorState />}
        >
          {(summary) => (
            <Card className="h-[calc(100vh-75px)] py-0">
              <ScrollArea className="h-full [&>[data-slot=scroll-area-viewport]>div]:h-full">
                <CardContent className="h-full flex flex-col p-4">
                  <div key={summary.id} className="flex-1 min-h-0 rounded-md">
                    <p
                      className="prose text-muted-foreground! max-w-full w-full"
                      dangerouslySetInnerHTML={{
                        __html: marked.parse(summary.summary) as string,
                      }}
                    />
                  </div>
                </CardContent>
              </ScrollArea>
            </Card>
          )}
        </AsyncBoundary>
      )}
    </>
  );
};
