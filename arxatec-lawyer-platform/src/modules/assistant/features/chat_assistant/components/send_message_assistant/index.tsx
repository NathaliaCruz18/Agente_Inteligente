import { MessageForm } from "./components/";
import { SendMessageAssistantProvider } from "./context/provider";

export const SendMessageAssistant: React.FC = () => {
  return (
    <div className="relative">
      <SendMessageAssistantProvider>
        <MessageForm />
      </SendMessageAssistantProvider>
    </div>
  );
};
