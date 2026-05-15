import { EmptyState, Messages } from "../components";
import { useAssistantTitle } from "../hooks";
import { useAssistantParams } from "@/modules/assistant/hooks";
import { useChatAssistant } from "../context";

function ChatAssistantContent() {
  const { assistantId } = useAssistantParams();
  const { messages } = useChatAssistant();

  useAssistantTitle();

  const isNewConversation =
    !assistantId || assistantId.toLowerCase() === "nuevo";

  const showEmptyState = isNewConversation || messages.length === 0;

  return (
    <>
      {showEmptyState ? (
        <div className="max-w-4xl mx-auto w-full relative h-screen px-8 py-8 flex items-center justify-center">
          <EmptyState />
        </div>
      ) : (
        <div className="w-full h-screen flex flex-col overflow-hidden">
          <Messages />
        </div>
      )}
    </>
  );
}

export default function ChatAssistantPage() {
  return <ChatAssistantContent />;
}
