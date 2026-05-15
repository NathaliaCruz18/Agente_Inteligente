import {
  AsyncBoundary,
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "arxatec-ui";
import { X } from "lucide-react";
import { type FC, useState } from "react";
import { useTasksParams } from "@/modules/tasks/hooks";
import { useMediaQuery } from "@/hooks";
import { cn } from "@/utilities";
import type { Task } from "@/types";
import {
  ErrorState,
  LoadingState,
  UpdateTaskFooter,
  UpdateTaskMobileHeader,
  UpdateTaskMobileRail,
  UpdateTaskScroll,
} from "./components";
import { TaskChat } from "../task_chat";
import {
  useUpdateTaskSheetForm,
  useUpdateTaskSheetMutations,
  useUpdateTaskSheetTask,
} from "./hooks";
import { UPDATE_TASK_TABS, type UpdateTaskTab } from "./types";
import { DiscardUnsavedDialog } from "../";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
  taskId: string;
}

export const UpdateTaskSheet: FC<Props> = ({ open, setOpen, taskId }) => {
  const { workspaceId } = useTasksParams();

  const {
    data,
    isPending: isPendingTask,
    isError: isErrorTask,
  } = useUpdateTaskSheetTask({ open, taskId, workspaceId });

  const {
    control,
    errors,
    register,
    handleSubmit,
    reset,
    isDirty,
    resetFromTask,
  } = useUpdateTaskSheetForm({ data });

  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  const hasUnsavedEdits = Boolean(data) && isDirty;

  const { handleFormSubmit, isPending, handleDelete, isDeleting } =
    useUpdateTaskSheetMutations({
      workspaceId,
      taskId,
      parentId: data?.parent_id ?? undefined,
      reset,
      setOpen,
    });

  const [activeTab, setActiveTab] = useState<UpdateTaskTab>(
    UPDATE_TASK_TABS.DETAILS
  );

  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const formLocked = isPending || isDeleting;

  const finalizeClose = () => {
    resetFromTask(data);
    setOpen(false);
  };

  const handleSheetOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      if (hasUnsavedEdits) {
        setConfirmDiscardOpen(true);
        return;
      }
      finalizeClose();
      return;
    }
    setOpen(nextOpen);
  };

  const handleConfirmDiscard = () => {
    setConfirmDiscardOpen(false);
    finalizeClose();
  };

  const footer = (
    <UpdateTaskFooter
      onSaveClick={handleSubmit(handleFormSubmit)}
      onDelete={handleDelete}
      isPending={isPending}
      isDeleting={isDeleting}
    />
  );

  return (
    <>
      <DiscardUnsavedDialog
        open={confirmDiscardOpen}
        onOpenChange={setConfirmDiscardOpen}
        onConfirmDiscard={handleConfirmDiscard}
      />
      <Sheet open={open} onOpenChange={handleSheetOpenChange}>
        <SheetContent
          className={cn(
            "w-full p-0 h-dvh gap-0! [&>button]:hidden shadow-2xl border-none",
            isDesktop
              ? "flex flex-col max-w-[80vw]! 2xl:max-w-[70vw]!"
              : "flex flex-row max-w-[720px]!"
          )}
        >
          {isDesktop ? (
            <>
              <SheetHeader className="flex flex-row items-center justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <SheetTitle>
                    {data?.parent?.title ? (
                      <div className="flex flex-col">
                        <span className="text-xs font-normal text-muted-foreground uppercase tracking-wider">
                          Subtarea de
                        </span>
                        <span className="truncate max-w-[400px] block">
                          {data.parent.title}
                        </span>
                      </div>
                    ) : (
                      "Detalles de la tarea"
                    )}
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Aquí podrás ver los detalles de la tarea seleccionada.
                  </SheetDescription>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  className="size-7 shrink-0"
                  onClick={() => handleSheetOpenChange(false)}
                  aria-label="Cerrar"
                >
                  <X />
                </Button>
              </SheetHeader>
              <AsyncBoundary<Task>
                data={data}
                isError={isErrorTask}
                isLoading={isPendingTask}
                ErrorComponent={<ErrorState />}
                LoadingComponent={<LoadingState />}
              >
                {(task) => (
                  <div className="flex flex-1 flex-row min-h-0 min-w-0">
                    <div className="flex flex-1 flex-col min-w-0 bg-background">
                      <UpdateTaskScroll
                        task={task}
                        taskId={taskId}
                        isDesktop={isDesktop}
                        formLocked={formLocked}
                        register={register}
                        control={control}
                        errors={errors}
                      />
                      {footer}
                    </div>
                    <div className="flex w-1/2 min-w-0 flex-col items-center gap-2 border-l border-border pt-1 text-muted-foreground">
                      <TaskChat taskId={taskId} />
                    </div>
                  </div>
                )}
              </AsyncBoundary>
            </>
          ) : (
            <>
              <div className="flex min-w-0 flex-1 flex-col bg-background">
                <UpdateTaskMobileHeader
                  activeTab={activeTab}
                  onClose={() => handleSheetOpenChange(false)}
                  parentTitle={data?.parent?.title}
                />

                <AsyncBoundary<Task>
                  data={data}
                  isError={isErrorTask}
                  isLoading={isPendingTask}
                  ErrorComponent={<ErrorState />}
                  LoadingComponent={<LoadingState />}
                >
                  {(task) =>
                    activeTab === UPDATE_TASK_TABS.DETAILS ? (
                      <>
                        <UpdateTaskScroll
                          task={task}
                          taskId={taskId}
                          isDesktop={isDesktop}
                          formLocked={formLocked}
                          register={register}
                          control={control}
                          errors={errors}
                        />
                        {footer}
                      </>
                    ) : (
                      <div className="flex min-h-0 flex-1 flex-col">
                        <TaskChat taskId={taskId} />
                      </div>
                    )
                  }
                </AsyncBoundary>
              </div>

              <UpdateTaskMobileRail
                activeTab={activeTab}
                onTabChange={setActiveTab}
              />
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
};
