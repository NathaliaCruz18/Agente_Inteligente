import { Popover, PopoverContent, PopoverTrigger, Button } from "arxatec-ui";
import { Loader2Icon, MicIcon } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { speechToText } from "@/modules/assistant/features/chat_assistant/services";
import { useAssistantParams } from "@/modules/assistant/hooks";
import { toast } from "sonner";
import { useSendMessageAssistantContext } from "../../../../context/hooks";

export const AudioButton: React.FC = () => {
  const { isPending, onTranscriptionSuccess } =
    useSendMessageAssistantContext();
  const { workspaceId } = useAssistantParams();
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const uploadAudioMutation = useMutation({
    mutationKey: ["assistant-audio-message"],
    mutationFn: async (file: File) => {
      const text = await speechToText(workspaceId!, file);
      return text;
    },
    onSuccess: (text) => {
      onTranscriptionSuccess(text);
    },
    onError: (error) => {
      toast.error("Error al transcribir el audio", {
        description: error.message,
      });
    },
  });

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        const audioFile = new File([audioBlob], "recording.webm", {
          type: "audio/webm",
        });

        uploadAudioMutation.mutate(audioFile);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };

  const handleStopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;

    recorder.stop();
    recorder.stream.getTracks().forEach((track) => track.stop());
    setIsRecording(false);
  };

  const handleClickMic = () => {
    if (isRecording) {
      handleStopRecording();
    } else {
      void handleStartRecording();
    }
  };

  return (
    <Popover open={isRecording}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size="icon"
          className="w-fit size-8"
          disabled={isPending || uploadAudioMutation.isPending}
          onClick={handleClickMic}
        >
          {isRecording || uploadAudioMutation.isPending ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <MicIcon className="size-4" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 flex flex-col gap-3" align="end">
        <p className="text-xs text-muted-foreground">
          Grabando... habla cerca del micrófono.
        </p>
        <div className="flex items-end gap-1 h-3 w-full" aria-hidden="true">
          {[
            0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6,
            0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1, 1.05, 1.1, 1.15, 1.2,
            1.25, 1.3, 1.35, 1.4, 1.45, 1.5, 1.55, 1.6, 1.65, 1.7, 1.75, 1.8,
            1.85, 1.9, 1.95, 2,
          ].map((delay) => (
            <motion.span
              key={delay}
              className="w-[2px] h-full bg-primary rounded-full"
              style={{ transformOrigin: "bottom" }}
              initial={{ scaleY: 0.3 }}
              animate={{ scaleY: [0.3, 1, 0.3] }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                ease: "easeInOut",
                delay,
              }}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};
