import React from "react";
import { Copy, Loader2, ThumbsDown, ThumbsUp } from "lucide-react";
import { ThinkingAnimation } from "..";
import { Button } from "arxatec-ui";
import { toast } from "sonner";
import { MarkdownContent } from "../markdown_content";
import { useSoonToast } from "../../utilities";
import { useChatAssistant } from "../../context";

interface Props {
  content: string;
}

export const MessageAssistant: React.FC<Props> = ({ content }) => {
  const showSoonToast = useSoonToast();
  const { openSourcesPanel } = useChatAssistant();

  const copyContent = async () => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Contenido copiado.");
    } catch {
      toast.error("No se pudo copiar el contenido.");
    }
  };

  const isThinking = content === "Pensando...";

  return (
    <div className="flex space-x-3 items-start mb-7">
      <div className="flex-col flex-1">
        <div className="flex-1 min-w-0">
          <div className="rounded-md relative group">
            {isThinking ? (
              <div className="text-sm leading-relaxed prose w-full max-w-full text-primary! flex items-center justify-start gap-2">
                <Loader2 className="size-4 animate-spin" />
                <ThinkingAnimation />
              </div>
            ) : (
              <div className="w-full flex flex-col gap-2">
                <MarkdownContent content={content} className="text-primary!" />
                <div className="flex items-center justify-start gap-0">
                  <Button
                    variant="ghost"
                    className="size-7"
                    size="sm"
                    onClick={copyContent}
                  >
                    <Copy className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="size-7"
                    size="sm"
                    onClick={showSoonToast}
                  >
                    <ThumbsUp className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="size-7"
                    size="sm"
                    onClick={showSoonToast}
                  >
                    <ThumbsDown className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="h-7 px-2"
                    size="sm"
                    onClick={openSourcesPanel}
                  >
                    Fuentes
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
