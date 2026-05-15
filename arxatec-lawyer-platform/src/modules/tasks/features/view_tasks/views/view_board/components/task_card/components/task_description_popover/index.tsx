import { Text } from "lucide-react";
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ScrollArea,
} from "arxatec-ui";
import { cn } from "@/utilities";
import { marked } from "marked";
import descriptionEditorStyles from "@/styles/description-editor.module.css";

interface Props {
  description: string | null;
}

export const TaskDescriptionPopover = ({ description }: Props) => (
  <Popover>
    <PopoverTrigger asChild>
      <Button className="size-6" variant="outline">
        <Text className="size-3" />
      </Button>
    </PopoverTrigger>
    <PopoverContent
      className="w-72 max-w-[min(18rem,calc(100vw-2rem))] p-0 overflow-hidden"
      align="start"
    >
      <ScrollArea className="h-56 w-full">
        <div className="p-4 pr-3">
          <div
            className={cn(descriptionEditorStyles.editorContent)}
            dangerouslySetInnerHTML={{
              __html: marked.parse(description ?? "") as string,
            }}
          />
        </div>
      </ScrollArea>
    </PopoverContent>
  </Popover>
);
