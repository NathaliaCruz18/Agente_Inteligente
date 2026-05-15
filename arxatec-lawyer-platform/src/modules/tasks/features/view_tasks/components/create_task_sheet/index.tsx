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
import { format } from "date-fns";
import { useMemo, useState } from "react";
import { useTasksParams } from "@/modules/tasks/hooks";
import { useMediaQuery } from "@/hooks";
import { cn } from "@/utilities";
import type { Task } from "@/types";
import type { CreateTaskType } from "../../types";
import { deleteTask, type CreateTaskDraftPayload } from "../../services";
import {
  CreateTaskChatPanel,
  CreateTaskFooter,
  CreateTaskMobileHeader,
  CreateTaskMobileRail,
  CreateTaskScroll,
  ErrorState,
  LoadingState,
} from "./components";
import {
  useCreateTask,
  useCreateTaskDraft,
  useCreateTaskSheetForm,
} from "./hooks";
import { DiscardUnsavedDialog } from "../";
import {
  UPDATE_TASK_TABS,
  type UpdateTaskTab,
} from "../update_task_sheet/types";

function subtasksStateKey(task: Task | undefined): string {
  if (!task) return "";
  const ids = [...(task.subtasks?.map((s) => s.id) ?? [])].sort().join(",");
  const count = task.children_count ?? task.subtasks?.length ?? 0;
  return `${count}|${ids}`;
}

function attachmentsStateKey(task: Task | undefined): string {
  if (!task) return "";
  const list = task.attachments ?? [];
  const ids = [...list.map((a) => a.id)].sort().join(",");
  return `${list.length}|${ids}`;
}

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const CreateTaskSheet: React.FC<Props> = ({ open, setOpen }) => {
  const { workspaceId, spaceId } = useTasksParams();

  const {
    draftData,
    isPendingDraft,
    isErrorDraft,
    liveDraftTask,
    draftTaskIdRef,
    leavingWithoutSaveRef,
    queryClient,
  } = useCreateTaskDraft({ open, workspaceId, spaceId });

  const {
    control,
    errors,
    register,
    handleSubmit,
    resetWizard,
    savedRef,
    isDirty,
    selectedTagIds,
    setSelectedTagIds,
    taskForSubtasksAndAttachments,
  } = useCreateTaskSheetForm({ open, draftData, liveDraftTask });

  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  const baselineTagsKey = useMemo(
    () => [...(draftData?.task?.tags?.map((t) => t.id) ?? [])].sort().join(","),
    [draftData?.task?.id, draftData?.task?.tags]
  );
  const currentTagsKey = useMemo(
    () => [...selectedTagIds].sort().join(","),
    [selectedTagIds]
  );
  const tagsDirty = baselineTagsKey !== currentTagsKey;

  const baselineSubtasksKey = useMemo(
    () => subtasksStateKey(draftData?.task),
    [
      draftData?.task?.id,
      draftData?.task?.subtasks,
      draftData?.task?.children_count,
    ]
  );
  const baselineAttachmentsKey = useMemo(
    () => attachmentsStateKey(draftData?.task),
    [draftData?.task?.id, draftData?.task?.attachments]
  );
  const currentTaskForFiles = liveDraftTask ?? draftData?.task;
  const currentSubtasksKey = useMemo(
    () => subtasksStateKey(currentTaskForFiles),
    [
      currentTaskForFiles?.id,
      currentTaskForFiles?.subtasks,
      currentTaskForFiles?.children_count,
    ]
  );
  const currentAttachmentsKey = useMemo(
    () => attachmentsStateKey(currentTaskForFiles),
    [currentTaskForFiles?.id, currentTaskForFiles?.attachments]
  );
  const subtasksOrAttachmentsDirty =
    baselineSubtasksKey !== currentSubtasksKey ||
    baselineAttachmentsKey !== currentAttachmentsKey;

  const hasUnsavedEdits =
    Boolean(draftData?.task) &&
    (isDirty || tagsDirty || subtasksOrAttachmentsDirty);

  const [activeTab, setActiveTab] = useState<UpdateTaskTab>(
    UPDATE_TASK_TABS.DETAILS
  );

  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const { createTask, isPending: isCreating } = useCreateTask({
    workspaceId,
    onSuccess: () => {
      savedRef.current = true;
      queryClient.removeQueries({ queryKey: ["create_task_draft"] });
      resetWizard();
      setOpen(false);
    },
  });

  const onSubmit = (data: CreateTaskType) => {
    const draftId = draftData?.task_id ?? draftTaskIdRef.current;
    if (!draftId || !workspaceId) return;

    const apiData = {
      ...data,
      start_date: data.start_date
        ? format(data.start_date, "yyyy-MM-dd")
        : data.start_date,
      due_date: data.due_date
        ? format(data.due_date, "yyyy-MM-dd")
        : data.due_date,
    };
    createTask({
      draftTaskId: draftId,
      data: apiData as CreateTaskType,
      tagIds: selectedTagIds,
    });
  };

  const finalizeClose = () => {
    const shouldDiscard = !savedRef.current;
    const idToDelete = draftTaskIdRef.current;
    void queryClient.cancelQueries({ queryKey: ["create_task_draft"] });
    leavingWithoutSaveRef.current = shouldDiscard;
    if (shouldDiscard && idToDelete && workspaceId) {
      void deleteTask(workspaceId, idToDelete).catch(() => {});
    }
    savedRef.current = false;
    draftTaskIdRef.current = null;
    void queryClient.removeQueries({ queryKey: ["create_task_draft"] });
    setOpen(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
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

  const formLocked = isCreating;

  const chatTaskId = draftData?.task_id ?? "";

  const scroll = (
    <CreateTaskScroll
      draftData={draftData}
      taskId={draftData?.task_id}
      formLocked={formLocked}
      register={register}
      control={control}
      errors={errors}
      selectedTagIds={selectedTagIds}
      onSelectedTagIdsChange={setSelectedTagIds}
      taskForSubtasksAndAttachments={taskForSubtasksAndAttachments}
      isCreating={isCreating}
    />
  );

  const footer = (
    <CreateTaskFooter
      onClick={handleSubmit(onSubmit)}
      isPendingDraft={isPendingDraft}
      isErrorDraft={isErrorDraft}
      draftData={draftData}
      isCreating={isCreating}
    />
  );

  const chatPanel = <CreateTaskChatPanel taskId={chatTaskId} />;

  return (
    <>
      <DiscardUnsavedDialog
        open={confirmDiscardOpen}
        onOpenChange={setConfirmDiscardOpen}
        onConfirmDiscard={handleConfirmDiscard}
      />
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent
          className={cn(
            "w-full p-0 h-dvh gap-0! [&>button]:hidden shadow-2xl border-none",
            isDesktop
              ? "flex flex-col max-w-[80vw]! 2xl:max-w-[70vw]!"
              : "flex max-w-[720px]! flex-row"
          )}
        >
          {isDesktop ? (
            <>
              <SheetHeader className="flex flex-row items-center justify-between gap-2 border-b">
                <div className="flex flex-col gap-1">
                  <SheetTitle>Crear tarea</SheetTitle>
                  <SheetDescription className="sr-only">
                    Completa los datos para crear una nueva tarea en el tablero.
                  </SheetDescription>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  className="size-7 shrink-0"
                  onClick={() => handleOpenChange(false)}
                  aria-label="Cerrar"
                >
                  <X />
                </Button>
              </SheetHeader>
              <AsyncBoundary<CreateTaskDraftPayload>
                data={draftData}
                isError={isErrorDraft}
                isLoading={isPendingDraft}
                ErrorComponent={<ErrorState />}
                LoadingComponent={<LoadingState />}
              >
                {() => (
                  <div className="flex min-h-0 min-w-0 flex-1 flex-row">
                    <div className="flex min-w-0 flex-1 flex-col bg-background">
                      {scroll}
                      {footer}
                    </div>
                    <div className="flex w-1/2 min-w-0 flex-col gap-2 border-l border-border pt-1 text-muted-foreground">
                      {chatPanel}
                    </div>
                  </div>
                )}
              </AsyncBoundary>
            </>
          ) : (
            <>
              <div className="flex min-w-0 flex-1 flex-col bg-background">
                <CreateTaskMobileHeader
                  activeTab={activeTab}
                  onClose={() => handleOpenChange(false)}
                />

                <AsyncBoundary<CreateTaskDraftPayload>
                  data={draftData}
                  isError={isErrorDraft}
                  isLoading={isPendingDraft}
                  ErrorComponent={<ErrorState />}
                  LoadingComponent={<LoadingState />}
                >
                  {() =>
                    activeTab === UPDATE_TASK_TABS.DETAILS ? (
                      <>
                        {scroll}
                        {footer}
                      </>
                    ) : (
                      <div className="flex min-h-0 flex-1 flex-col">
                        {chatPanel}
                      </div>
                    )
                  }
                </AsyncBoundary>
              </div>

              <CreateTaskMobileRail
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
