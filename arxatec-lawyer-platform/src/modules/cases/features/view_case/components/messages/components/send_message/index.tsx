import {
  Button,
  EmojiPicker,
  EmojiPickerContent,
  EmojiPickerSearch,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ScrollArea,
  Textarea,
} from "arxatec-ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon, SendIcon, SmilePlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { sendMessageSchema } from "../../schemas";
import type { SendMessageRequest } from "../../types";
import { toast } from "sonner";
import { sendMessage } from "../../services";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useCaseParams } from "@/modules/cases/hooks";
import { cn } from "@/utilities";

export const SendMessage = () => {
  const { caseId } = useCaseParams();
  const [onFocus, setOnFocus] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch,
  } = useForm<SendMessageRequest>({
    resolver: zodResolver(sendMessageSchema),
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (message: string) => sendMessage(caseId!, message),
  });

  const onSuccess = () => reset();

  const onError = (error: Error) => {
    toast.error("Error al enviar el mensaje", {
      description: error.message,
    });
  };

  const onSubmit = (data: SendMessageRequest) => {
    mutate(data.content, {
      onSuccess,
      onError,
    });
  };

  const onEmojiClick = (emoji: string) => {
    const prevContent = watch("content");
    setValue("content", prevContent + emoji);
  };

  return (
    <div className="relative">
      <form
        className={cn(
          "grid gap-2 bg-accent transition-all border rounded-md py-1 px-1",
          errors.content && "border-rose-500/10",
          onFocus && "ring-ring/50 ring-[3px]"
        )}
        onSubmit={handleSubmit(onSubmit)}
      >
        <Textarea
          placeholder="Escribe un mensaje"
          className="bg-transparent! h-full max-h-[400px]! align-bottom min-h-[40px]! resize-none! outline-none focus-visible:ring-0 border-none shadow-none"
          rows={1}
          {...register("content")}
          onFocus={() => setOnFocus(true)}
          onBlur={() => setOnFocus(false)}
        />

        <div className="flex items-center justify-end gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                type="button"
                onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)}
              >
                <SmilePlus className="w-4 h-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-fit p-0" align="end" side="top">
              <EmojiPicker onEmojiSelect={({ emoji }) => onEmojiClick(emoji)}>
                <ScrollArea className="h-[342px]">
                  <EmojiPickerSearch placeholder="Buscar emoji..." />
                  <EmojiPickerContent />
                </ScrollArea>
              </EmojiPicker>
            </PopoverContent>
          </Popover>
          <Button type="submit" size="icon" disabled={isPending}>
            {isPending ? (
              <Loader2Icon className="w-4 h-4 animate-spin" />
            ) : (
              <SendIcon className="w-4 h-4" />
            )}
          </Button>
        </div>
      </form>
      {errors.content && (
        <p className="text-sm text-rose-500 mt-2">{errors.content.message}</p>
      )}
    </div>
  );
};
