import { Button } from "arxatec-ui";
import { Loader2Icon, SendIcon, XIcon } from "lucide-react";
import { useSendMessageAssistantContext } from "../../../../context/hooks";

export const SendButton: React.FC = () => {
  const { isPending, hasContent, stopGenerating } =
    useSendMessageAssistantContext();

  if (isPending) {
    return (
      <Button
        type="button"
        size="icon"
        className="w-fit size-8 bg-rose-500 hover:bg-rose-600 text-white transition-colors"
        onClick={stopGenerating}
        title="Cancelar generación"
      >
        <XIcon className="size-4" />
      </Button>
    );
  }

  if (!hasContent) {
    return (
      <Button
        type="button"
        size="icon"
        className="w-fit size-8"
        disabled={isPending}
      >
        <Loader2Icon className="size-4" />
      </Button>
    );
  }

  return (
    <Button
      type="submit"
      size="icon"
      className="w-fit size-8"
      disabled={isPending}
    >
      <SendIcon className="size-4" />
    </Button>
  );
};
