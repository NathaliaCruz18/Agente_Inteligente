import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "arxatec-ui";
import {
  AttachmentButton,
  AudioButton,
  CaseSelectButton,
  SendButton,
} from "..";
import { ImprovePromptDialog } from "../improve_prompt_dialog";
import { ChevronDown, Sparkles } from "lucide-react";
import { useSendMessageAssistantContext } from "../../../../context/hooks";
import { useState } from "react";

export const ActionButtons: React.FC = () => {
  const { hasContent, isPending } = useSendMessageAssistantContext();
  const [improveOpen, setImproveOpen] = useState(false);

  return (
    <div className="flex items-center justify-between gap-2 px-2">
      <div className="flex items-center gap-1">
        <AttachmentButton />
        <CaseSelectButton />
      </div>
      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={!hasContent}
                onClick={() => setImproveOpen(true)}
                aria-label="Mejorar consulta"
              >
                <Sparkles className="size-4" />
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent className="max-w-[180px] w-full" side="bottom">
            {hasContent
              ? "Obtén ideas para precisar tu consulta antes de enviarla."
              : "Escribe un mensaje para usar esta opción."}
          </TooltipContent>
        </Tooltip>
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="sm">
                  Rápido
                  <ChevronDown className="size-4" />
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent className="max-w-[180px] w-full" side="bottom">
              Selecciona el nivel de respuesta rápida o profesional.
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent className="w-60" align="end">
            <DropdownMenuItem className="flex flex-col gap-0 justify-start items-start">
              <p>Rápido</p>
              <p className="text-muted-foreground">
                Responde rápidamente a bajo costo.
              </p>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex flex-col gap-0 justify-start items-start"
              disabled
            >
              <p>Profesional</p>
              <p className="text-muted-foreground">
                Resuelve problemas complejos con mayor precisión.
              </p>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex flex-col gap-0 justify-start items-start"
              disabled
            >
              <p>Máximo</p>
              <p className="text-muted-foreground">
                Piensa más tiempo para resolver tareas avanzadas.
              </p>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {isPending || hasContent ? <SendButton /> : <AudioButton />}
      </div>
      <ImprovePromptDialog open={improveOpen} onOpenChange={setImproveOpen} />
    </div>
  );
};
