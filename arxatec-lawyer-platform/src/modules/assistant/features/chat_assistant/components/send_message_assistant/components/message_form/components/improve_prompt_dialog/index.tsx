import { useAssistantParams } from "@/modules/assistant/hooks";
import {
  improveAssistantPrompt,
  refineAssistantPromptWithAnswers,
} from "@/modules/assistant/features/chat_assistant/services";
import { AsyncBoundary, Dialog, DialogContent } from "arxatec-ui";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useSendMessageAssistantContext } from "../../../../context/hooks";
import {
  EmptyState,
  ErrorState,
  Footer,
  Heading,
  LoadingState,
  SuggestionsList,
} from "./components";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ImprovePromptDialog: React.FC<Props> = ({
  open,
  onOpenChange,
}) => {
  const { workspaceId } = useAssistantParams();
  const { getMessageDraft, setMessageDraft } = useSendMessageAssistantContext();

  const { mutate, data, isPending, isError, reset } = useMutation({
    mutationFn: (query: string) => improveAssistantPrompt(workspaceId!, query),
  });

  const {
    mutate: refineMutate,
    isPending: isRefining,
    reset: resetRefineMutation,
  } = useMutation({
    mutationFn: (payload: {
      query: string;
      questions: Array<{ question: string; answer: string }>;
    }) =>
      refineAssistantPromptWithAnswers(
        workspaceId!,
        payload.query,
        payload.questions
      ),
    onSuccess: (result) => {
      setMessageDraft(result.query);
      onOpenChange(false);
    },
    onError: () => {
      toast.error(
        "No se pudo aplicar la mejora. Comprueba tu conexión e inténtalo de nuevo."
      );
    },
  });

  const [selectedByQuestion, setSelectedByQuestion] = useState<
    Record<number, string>
  >({});

  const requestPromptSuggestions = () => {
    if (!workspaceId) return;
    const query = getMessageDraft();
    if (!query) return;
    mutate(query);
  };

  useEffect(() => {
    if (!open) {
      reset();
      resetRefineMutation();
      setSelectedByQuestion({});
      return;
    }
    requestPromptSuggestions();
  }, [open, workspaceId, getMessageDraft, mutate, reset, resetRefineMutation]);

  useEffect(() => {
    if (data?.items) {
      setSelectedByQuestion({});
    }
  }, [data]);

  const totalQuestions = data?.items.length ?? 0;
  const selectedCount = Object.keys(selectedByQuestion).length;

  const canApplyImprove =
    !!workspaceId &&
    !isPending &&
    !isError &&
    !isRefining &&
    (totalQuestions === 0 || selectedCount === totalQuestions);

  const handleApplyImprove = () => {
    if (!workspaceId || isPending || isRefining) return;
    const query = getMessageDraft();
    if (!query) return;

    const items = data?.items ?? [];
    if (items.length === 0) {
      refineMutate({ query, questions: [] });
      return;
    }

    if (selectedCount !== totalQuestions) return;

    const questions = items.map((item, i) => {
      const optIndex = Number(selectedByQuestion[i]);
      const answer = item.answers[optIndex];
      return { question: item.question, answer: answer ?? "" };
    });

    refineMutate({ query, questions });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <Heading />
        <div className="min-h-[140px] py-2">
          <AsyncBoundary
            isLoading={isPending}
            isError={isError}
            data={data?.items ?? []}
            LoadingComponent={<LoadingState />}
            ErrorComponent={<ErrorState />}
            EmptyComponent={<EmptyState />}
          >
            {(items) => (
              <SuggestionsList
                items={items}
                selectedByQuestion={selectedByQuestion}
                onSelectedChange={(questionIndex, optionValue) =>
                  setSelectedByQuestion((prev) => ({
                    ...prev,
                    [questionIndex]: optionValue,
                  }))
                }
              />
            )}
          </AsyncBoundary>
        </div>
        <Footer
          onRegenerate={requestPromptSuggestions}
          onApply={handleApplyImprove}
          regenerateDisabled={isPending || isRefining}
          applyDisabled={!canApplyImprove}
          isRefining={isRefining}
        />
      </DialogContent>
    </Dialog>
  );
};
