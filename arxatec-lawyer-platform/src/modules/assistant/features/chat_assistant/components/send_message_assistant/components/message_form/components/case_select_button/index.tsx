import { SelectCaseTableSheet } from "@/components/shared/case_select/components";
import { Button, Tooltip, TooltipContent, TooltipTrigger } from "arxatec-ui";
import { BookIcon } from "lucide-react";
import { useState } from "react";
import { useSendMessageAssistantContext } from "../../../../context/hooks";

export const CaseSelectButton: React.FC = () => {
  const { selectedCaseId, setSelectedCaseId } =
    useSendMessageAssistantContext();
  const [openCasesSheet, setOpenCasesSheet] = useState(false);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          size="icon"
          className="w-fit size-8"
          variant={selectedCaseId ? "default" : "secondary"}
          type="button"
          onClick={() => setOpenCasesSheet(true)}
        >
          <BookIcon className="size-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent className="max-w-[280px] w-full" side="bottom">
        Selecciona un caso y el asistente usará toda su información para
        ayudarte con tu consulta.
      </TooltipContent>
      <SelectCaseTableSheet
        open={openCasesSheet}
        setOpen={setOpenCasesSheet}
        onSelectCase={(caseId: string | null) => {
          setSelectedCaseId(caseId);
        }}
        defaultValue={selectedCaseId}
      />
    </Tooltip>
  );
};
