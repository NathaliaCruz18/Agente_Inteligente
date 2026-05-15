import { AsyncBoundary, Sheet, SheetContent } from "arxatec-ui";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useFinancesParams } from "@/modules/finances/hooks";
import type { UpdateIncomeRequest } from "../../types";
import { DiscardUnsavedDialog } from "../discard_unsaved_dialog";
import {
  CreateIncomeFormBody,
  CreateIncomeSheetHeader,
  CreateIncomeSubmitFooter,
  ErrorState,
  LoadingState,
} from "./components";
import {
  CREATE_INCOME_DRAFT_QUERY_KEY,
  useCreateIncomeDraft,
  useCreateIncomeForm,
  useCreateIncomeSheetDiscard,
  useUpdateIncome,
} from "./hooks";
import { fileIdsKey, startOfDayMs } from "../../utils";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateIncomeSheet = ({ isOpen, onClose }: Props) => {
  const queryClient = useQueryClient();
  const { workspaceId } = useFinancesParams();

  const {
    draftData,
    isPendingDraft,
    isErrorDraft,
    incomeDetail,
    draftIncomeIdRef,
  } = useCreateIncomeDraft(isOpen, workspaceId);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
    date,
    setDate,
    resetWizard,
  } = useCreateIncomeForm(isOpen);

  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [baselineDayMs, setBaselineDayMs] = useState<number | null>(null);
  const baselineCapturedForIncomeIdRef = useRef<string | null>(null);
  const [attachmentsBaselineKey, setAttachmentsBaselineKey] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmDiscardOpen(false);
      baselineCapturedForIncomeIdRef.current = null;
      setBaselineDayMs(null);
      setAttachmentsBaselineKey(null);
      return;
    }
    const incomeId = draftData?.income_id;
    if (!incomeId || isPendingDraft || isErrorDraft) return;
    if (baselineCapturedForIncomeIdRef.current === incomeId) return;
    baselineCapturedForIncomeIdRef.current = incomeId;
    setBaselineDayMs(startOfDayMs(date ?? new Date()));
    // New draft has no attachments yet; avoids a race if the user uploads
    // before the `income-detail` query resolves.
    setAttachmentsBaselineKey(fileIdsKey(undefined));
  }, [isOpen, draftData?.income_id, isPendingDraft, isErrorDraft, date]);

  const dateDirty =
    baselineDayMs !== null &&
    startOfDayMs(date ?? new Date()) !== baselineDayMs;

  const currentAttachmentIdsKey = fileIdsKey(incomeDetail?.files);
  const attachmentsDirty =
    attachmentsBaselineKey !== null &&
    currentAttachmentIdsKey !== attachmentsBaselineKey;

  const hasUnsavedEdits =
    Boolean(draftData?.income_id) &&
    !isPendingDraft &&
    !isErrorDraft &&
    (isDirty || dateDirty || attachmentsDirty);

  const { finalizeClose, markSaved } = useCreateIncomeSheetDiscard({
    isOpen,
    workspaceId,
    queryClient,
    draftIncomeIdFromQuery: draftData?.income_id,
    draftIncomeIdRef,
    onClose,
  });

  const incomeId = draftData?.income_id ?? draftIncomeIdRef.current ?? "";

  const { updateIncome, isPending } = useUpdateIncome({
    workspaceId,
    incomeId,
    onUpdateSuccess: () => {
      markSaved();
      void queryClient.removeQueries({
        queryKey: [CREATE_INCOME_DRAFT_QUERY_KEY],
      });
      resetWizard();
      onClose();
    },
  });

  const onSubmit = (data: UpdateIncomeRequest) => {
    const draftId = draftData?.income_id ?? draftIncomeIdRef.current;
    if (!draftId || !workspaceId) return;
    void updateIncome({ ...data, date });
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
        title="¿Cerrar sin registrar el ingreso?"
        description="Tienes cambios sin guardar o archivos subidos. Si cierras ahora, no se creará el ingreso y el borrador se eliminará."
        discardLabel="Cerrar sin registrar"
      />
      <Sheet open={isOpen} onOpenChange={handleSheetOpenChange}>
        <SheetContent className="max-w-[720px]! w-full p-0 flex flex-col h-dvh gap-0!">
          <CreateIncomeSheetHeader />
          <AsyncBoundary
            data={draftData}
            isError={isErrorDraft}
            isLoading={isPendingDraft}
            ErrorComponent={<ErrorState />}
            LoadingComponent={<LoadingState />}
          >
            {() => (
              <>
                <CreateIncomeFormBody
                  register={register}
                  control={control}
                  errors={errors}
                  date={date}
                  onDateChange={setDate}
                  workspaceId={workspaceId}
                  incomeId={draftData!.income_id}
                  folderId={draftData!.folder_id}
                  incomeDetail={incomeDetail}
                  isSubmitPending={isPending}
                />
                <CreateIncomeSubmitFooter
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
