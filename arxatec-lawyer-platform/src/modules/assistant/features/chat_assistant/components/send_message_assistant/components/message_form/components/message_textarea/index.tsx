import { Textarea } from "arxatec-ui";
import { useSendMessageAssistantContext } from "../../../../context/hooks";

export const MessageTextarea: React.FC = () => {
  const { register, setOnFocus, onSubmit, handleSubmit, setHasContent } =
    useSendMessageAssistantContext();
  const submitMessage = handleSubmit(onSubmit);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void submitMessage();
    }
  };

  const { onChange, ...restRegister } = register;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e);
    setHasContent(e.target.value.trim().length > 0);
  };

  return (
    <div className="px-2">
      <Textarea
        placeholder="Escribe un mensaje"
        className="bg-transparent! h-full max-h-[400px]! align-bottom min-h-[40px]! resize-none! outline-none focus-visible:ring-0 border-none shadow-none px-2"
        {...restRegister}
        onFocus={() => setOnFocus(true)}
        onBlur={() => setOnFocus(false)}
        onKeyDown={handleKeyDown}
        onChange={handleChange}
      />
    </div>
  );
};
