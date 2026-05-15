import { useState } from "react";
import { useColumnsData } from "../../../hooks";
import { AsyncBoundary } from "arxatec-ui";
import { UpdateTaskSheet } from "../../../components";
import { TimelineGrid } from "../timeline_grid";
import { ErrorState } from "../error_state";
import { LoadingState } from "../loading_state";

export const ViewTimeline = () => {
  const { columns, isLoading, isError } = useColumnsData();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const handleTaskClick = (taskId: string) => {
    setSelectedTaskId(taskId);
    setSheetOpen(true);
  };

  return (
    <>
      <AsyncBoundary
        isLoading={isLoading}
        isError={isError}
        data={columns}
        LoadingComponent={<LoadingState />}
        ErrorComponent={<ErrorState />}
      >
        {() => (
          <div className="flex bg-background h-[calc(100vh-6.6rem)] overflow-hidden">
            <TimelineGrid
              columns={columns ?? []}
              onTaskClick={handleTaskClick}
            />
          </div>
        )}
      </AsyncBoundary>

      <UpdateTaskSheet
        open={sheetOpen}
        setOpen={setSheetOpen}
        taskId={selectedTaskId ?? ""}
      />
    </>
  );
};
