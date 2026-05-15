import { useState } from "react";
import { Messages, SendMessageAssistant } from "./components";
import type { AssistantMessage } from "@/types";
import { EmptyState } from "./components/empty_state";

interface Props {
  fileId: string;
}

export const Assistant: React.FC<Props> = ({ fileId }) => {
  const [messages, setMessages] = useState<AssistantMessage[]>([]);

  return (
    <div className="border-l h-full w-full flex flex-col relative">
      {messages.length !== 0 ? (
        <div className="relative h-full w-full">
          <div className="absolute w-full h-full overflow-y-auto px-6 pt-6 top-0">
            <Messages messages={messages} />
          </div>
          <div className="absolute bottom-8 left-0 w-full px-6">
            <SendMessageAssistant
              fileId={fileId}
              onOptimisticMessage={setMessages}
            />
          </div>
        </div>
      ) : (
        <div className="p-6 h-full flex flex-col items-center justify-center w-full">
          <div className="w-full">
            <EmptyState />
            <SendMessageAssistant
              fileId={fileId}
              onOptimisticMessage={setMessages}
            />
          </div>
        </div>
      )}
    </div>
  );
};
