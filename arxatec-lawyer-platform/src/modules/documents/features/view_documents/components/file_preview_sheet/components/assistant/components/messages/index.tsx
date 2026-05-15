import type { AssistantMessage } from "@/types";
import { useEffect, useRef } from "react";
import { Message } from "..";

interface Props {
  messages: AssistantMessage[];
}

export const Messages: React.FC<Props> = ({ messages }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!messages || messages.length === 0) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="w-full h-full">
      {messages.map((message) => (
        <Message
          key={message.id}
          sent_name={message.sent_by === "assistant" ? "Asistente" : "Tú"}
          created_at={message.created_at}
          content={message.content}
        />
      ))}
      <div className="h-[100px]"></div>
      <div ref={messagesEndRef} />
    </div>
  );
};
