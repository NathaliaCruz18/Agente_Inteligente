import { AsyncBoundary, Sheet, SheetContent } from "arxatec-ui";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useFinancesParams } from "@/modules/finances/hooks";
import type { UpdateExpenseRequest } from "../../types";
import { DiscardUnsavedDialog } from "../discard_unsaved_dialog";
import {
  CreateExpenseFormBody,
  CreateExpenseSheetHeader,
  CreateExpenseSubmitFooter,
  ErrorState,
  LoadingState,
} from "./components";
import {
  CREATE_EXPENSE_DRAFT_QUERY_KEY,
  useCreateExpenseDraft,
  useCreateExpenseForm,
  useCreateExpenseSheetDiscard,
  useUpdateExpense,
} from "./hooks";
import { fileIdsKey, startOfDayMs } from "../../utils";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateExpenseSheet = ({ isOpen, onClose }: Props) => {
  const queryClient = useQueryClient();
  const { workspaceId } = useFinancesParams();

  const {
    draftData,
    isPendingDraft,
    isErrorDraft,
    expenseDetail,
    draftExpenseIdRef,
  } = useCreateExpenseDraft(isOpen, workspaceId);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
    date,
    setDate,
    resetWizard,
  } = useCreateExpenseForm(isOpen);

  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [baselineDayMs, setBaselineDayMs] = useState<number | null>(null);
  const baselineCapturedForExpenseIdRef = useRef<string | null>(null);
  const [attachmentsBaselineKey, setAttachmentsBaselineKey] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmDiscardOpen(false);
      baselineCapturedForExpenseIdRef.current = null;
      setBaselineDayMs(null);
      setAttachmentsBaselineKey(null);
      return;
    }
    const expenseId = draftData?.expense_id;
    if (!expenseId || isPendingDraft || isErrorDraft) return;
    if (baselineCapturedForExpenseIdRef.current === expenseId) return;
    baselineCapturedForExpenseIdRef.current = expenseId;
    setBaselineDayMs(startOfDayMs(date ?? new Date()));
    // New draft has no attachments yet; avoids a race if the user uploads
    // before the `expense-detail` query resolves.
    setAttachmentsBaselineKey(fileIdsKey(undefined));
  }, [isOpen, draftData?.expense_id, isPendingDraft, isErrorDraft, date]);

  const dateDirty =
    baselineDayMs !== null &&
    startOfDayMs(date ?? new Date()) !== baselineDayMs;

  const currentAttachmentIdsKey = fileIdsKey(expenseDetail?.files);
  const attachmentsDirty =
    attachmentsBaselineKey !== null &&
    currentAttachmentIdsKey !== attachmentsBaselineKey;

  const hasUnsavedEdits =
    Boolean(draftData?.expense_id) &&
    !isPendingDraft &&
    !isErrorDraft &&
    (isDirty || dateDirty || attachmentsDirty);

  const { finalizeClose, markSaved } = useCreateExpenseSheetDiscard({
    isOpen,
    workspaceId,
    queryClient,
    draftExpenseIdFromQuery: draftData?.expense_id,
    draftExpenseIdRef,
    onClose,
  });

  const expenseId = draftData?.expense_id ?? draftExpenseIdRef.current ?? "";

  const { updateExpense, isPending } = useUpdateExpense({
    workspaceId,
    expenseId,
    onUpdateSuccess: () => {
      markSaved();
      void queryClient.removeQueries({
        queryKey: [CREATE_EXPENSE_DRAFT_QUERY_KEY],
      });
      resetWizard();
      onClose();
    },
  });

  const onSubmit = (data: UpdateExpenseRequest) => {
    const draftId = draftData?.expense_id ?? draftExpenseIdRef.current;
    if (!draftId || !workspaceId) return;
    void updateExpense({ ...data, date });
  };

  const handleSheetOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      if (hasUnsavedEdits) {
        setConfirmDiscardOpen(true);
        return;
      }
      finalizeClose();
    }
  };

  const handleConfirmDiscard = () => {
    setConfirmDiscardOpen(false);
    finalizeClose();
  };

  return (
    <>
      <DiscardUnsavedDialog
        open={confirmDiscardOpen}
        onOpenChange={setConfirmDiscardOpen}
        onConfirmDiscard={handleConfirmDiscard}
        title="¿Cerrar sin registrar el gasto?"
        description="Tienes cambios sin guardar o archivos subidos. Si cierras ahora, no se creará el gasto y el borrador se eliminará."
        discardLabel="Cerrar sin registrar"
      />
      <Sheet open={isOpen} onOpenChange={handleSheetOpenChange}>
        <SheetContent className="max-w-[720px]! w-full p-0 flex flex-col h-dvh gap-0!">
          <CreateExpenseSheetHeader />
          <AsyncBoundary
            data={draftData}
            isError={isErrorDraft}
            isLoading={isPendingDraft}
            ErrorComponent={<ErrorState />}
            LoadingComponent={<LoadingState />}
          >
            {() => (
              <>
                <CreateExpenseFormBody
                  register={register}
                  control={control}
                  errors={errors}
                  date={date}
                  onDateChange={setDate}
                  workspaceId={workspaceId}
                  expenseId={draftData!.expense_id}
                  folderId={draftData!.folder_id}
                  expenseDetail={expenseDetail}
                  isSubmitPending={isPending}
                />
                <CreateExpenseSubmitFooter
                  isPending={isPending}
                  isDraftPending={isPendingDraft}
                  isDraftError={isErrorDraft}
                  onSubmit={handleSubmit(onSubmit)}
                />
              </>
            )}
          </AsyncBoundary>
        </SheetContent>
      </Sheet>
    </>
  );
};
