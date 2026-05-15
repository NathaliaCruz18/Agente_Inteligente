import type { ImprovePromptItem } from "@/modules/assistant/features/chat_assistant/types";
import { ScrollArea, ScrollBar } from "arxatec-ui";
import { QuestionItem } from "../question_item";
import { SelectionSummary } from "../selection_summary";

interface Props {
  items: ImprovePromptItem[];
  selectedByQuestion: Record<number, string>;
  onSelectedChange: (questionIndex: number, optionValue: string) => void;
}

export const SuggestionsList = ({
  items,
  selectedByQuestion,
  onSelectedChange,
}: Props) => {
  const total = items.length;
  const selected = Object.keys(selectedByQuestion).length;

  return (
    <>
      <SelectionSummary selected={selected} total={total} />
      <ScrollArea className="h-[380px] pr-1">
        <ol className="space-y-4 text-sm text-foreground">
          {items.map((item, i) => (
            <QuestionItem
              key={i}
              index={i}
              item={item}
              value={selectedByQuestion[i]}
              onValueChange={(value) => onSelectedChange(i, value)}
            />
          ))}
        </ol>
        <ScrollBar orientation="vertical" />
      </ScrollArea>
    </>
  );
};
