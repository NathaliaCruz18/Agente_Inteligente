import { Button, Textarea } from "arxatec-ui";
import { Loader2Icon, SendIcon } from "lucide-react";
import { cn } from "@/utilities";
import { useState } from "react";
import type { AssistantMessage } from "@/types";
import { toast } from "sonner";
import { sendAssistantMessage } from "../../service";
import { useDocumentsParams } from "@/modules/documents/hooks/use_documents_params";

interface Props {
  fileId: string;
  onOptimisticMessage: React.Dispatch<React.SetStateAction<AssistantMessage[]>>;
}

export const SendMessageAssistant: React.FC<Props> = ({
  fileId,
  onOptimisticMessage,
}) => {
  const { workspaceId } = useDocumentsParams();
  const [content, setContent] = useState("");
  const [onFocus, setOnFocus] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    const trimmed = content.trim();
    if (!trimmed) {
      setError("Escribe un mensaje");
      return;
    }

    setError(null);
    setIsPending(true);

    const userOptimisticMessage: AssistantMessage = {
      id: `temp-user-${Date.now()}`,
      content: trimmed,
      sent_by: "lawyer",
      created_at: new Date(),
    };

    const assistantMessageId = `temp-thinking-${Date.now()}`;
    const thinkingOptimisticMessage: AssistantMessage = {
      id: assistantMessageId,
      content: "Pensando...",
      sent_by: "assistant",
      created_at: new Date(),
    };

    onOptimisticMessage((prev) => [
      ...prev,
      userOptimisticMessage,
      thinkingOptimisticMessage,
    ]);

    setContent("");

    try {
      let isFirstChunk = true;
      await sendAssistantMessage(fileId, trimmed, workspaceId!, (chunk) => {
        const currentIsFirst = isFirstChunk;
        if (currentIsFirst) isFirstChunk = false;

        onOptimisticMessage((prev) =>
          prev.map((msg) => {
            if (msg.id !== assistantMessageId) return msg;
            const newContent = currentIsFirst
              ? chunk
              : msg.content === "Pensando..."
              ? chunk
              : msg.content + chunk;
            return { ...msg, content: newContent };
          })
        );
      });
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Error al enviar el mensaje";

      onOptimisticMessage((prev) =>
        prev.filter((msg) => msg.id !== assistantMessageId)
      );

      toast.error("Error al enviar el mensaje", { description: message });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="relative w-full">
      <form
        className={cn(
          "flex items-start gap-2 bg-card transition-all border rounded-md py-1 px-1",
          error && "border-rose-500/10",
          onFocus && "ring-ring/50 ring-[3px]"
        )}
        onSubmit={(e) => {
          e.preventDefault();
          if (isPending) return;
          void onSubmit();
        }}
      >
        <Textarea
          placeholder="Escribe un mensaje"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onFocus={() => setOnFocus(true)}
          onBlur={() => setOnFocus(false)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            if (e.shiftKey) return;
            e.preventDefault();
            if (isPending) return;
            void onSubmit();
          }}
          className="bg-transparent! resize-none h-full max-h-[400px]! min-h-[30px] align-bottom outline-none focus-visible:ring-0 border-none shadow-none"
        />

        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <Loader2Icon className="w-4 h-4 animate-spin" />
          ) : (
            <SendIcon />
          )}
        </Button>
      </form>
      {error && <p className="text-sm text-rose-500 mt-2">{error}</p>}
    </div>
  );
};
