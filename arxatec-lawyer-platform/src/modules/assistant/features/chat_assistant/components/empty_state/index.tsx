import { SendMessageAssistant } from "../send_message_assistant";
import { Isotype } from "arxatec-ui";

export const EmptyState: React.FC = () => {
  return (
    <div className="w-full  max-w-2xl mx-auto">
      <Isotype className="size-8 text-primary mx-auto mb-8" />
      <h1 className="text-2xl md:text-4xl font-bold font-serif text-center mb-10">
        ¿Qué aspecto del caso quieres abordar ahora?
      </h1>
      <SendMessageAssistant />
    </div>
  );
};
