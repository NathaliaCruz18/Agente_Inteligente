import { Button, Separator, Tooltip, TooltipContent, TooltipTrigger } from "arxatec-ui";
import { ListTodo, MessageSquareText } from "lucide-react";
import { cn } from "@/utilities";
import {
  UPDATE_TASK_TABS,
  type UpdateTaskTab,
} from "../../../update_task_sheet/types";

interface CreateTaskMobileRailProps {
  activeTab: UpdateTaskTab;
  onTabChange: (tab: UpdateTaskTab) => void;
}

export function CreateTaskMobileRail({
  activeTab,
  onTabChange,
}: CreateTaskMobileRailProps) {
  return (
    <div className="flex w-10 flex-col items-center gap-2 text-muted-foreground">
      <div className="flex h-full w-full flex-col items-center justify-start border-l border-border">
        <Separator className="mb-2 h-full" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "size-7 transition-all duration-200",
                activeTab === UPDATE_TASK_TABS.DETAILS
                  ? "bg-accent text-foreground"
                  : "hover:bg-accent/70 hover:text-foreground"
              )}
              onClick={() => onTabChange(UPDATE_TASK_TABS.DETAILS)}
            >
              <ListTodo className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left" className="font-medium">
            Detalles
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "size-7 transition-all duration-200",
                activeTab === UPDATE_TASK_TABS.CHAT
                  ? "bg-accent text-foreground"
                  : "hover:bg-accent/70 hover:text-foreground"
              )}
              onClick={() => onTabChange(UPDATE_TASK_TABS.CHAT)}
            >
              <MessageSquareText className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left" className="font-medium">
            Actividad
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
