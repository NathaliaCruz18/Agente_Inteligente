import type { ImprovePromptItem } from "@/modules/assistant/features/chat_assistant/types";
import { cn } from "@/utilities";
import { Label, RadioGroup, RadioGroupItem } from "arxatec-ui";

interface Props {
  index: number;
  item: ImprovePromptItem;
  value: string | undefined;
  onValueChange: (value: string) => void;
}

export const QuestionItem = ({
  index,
  item,
  value,
  onValueChange,
}: Props) => {
  const groupId = `improve-prompt-q${index}`;

  return (
    <li className="rounded-lg border bg-muted/20 p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Pregunta {index + 1}
      </p>
      <p className="mt-1 font-medium text-foreground">{item.question}</p>
      <RadioGroup
        className="mt-3 flex flex-col gap-2"
        value={value}
        onValueChange={onValueChange}
      >
        {item.answers.map((answer, j) => {
          const inputId = `${groupId}-opt${j}`;
          const optionValue = String(j);
          const isSelected = value === optionValue;
          return (
            <div
              key={inputId}
              className={cn(
                "flex items-start gap-2 rounded-md border px-2 py-1.5 transition-colors",
                isSelected
                  ? "border-primary/50 bg-primary/5"
                  : "border-border hover:bg-muted/40",
              )}
            >
              <RadioGroupItem
                value={optionValue}
                id={inputId}
                className="mt-0.5"
              />
              <Label
                htmlFor={inputId}
                className="cursor-pointer font-normal leading-snug text-muted-foreground"
              >
                {answer}
              </Label>
            </div>
          );
        })}
      </RadioGroup>
    </li>
  );
};
