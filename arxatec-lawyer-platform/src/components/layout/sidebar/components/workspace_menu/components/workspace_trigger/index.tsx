import { ChevronsUpDown } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  DropdownMenuTrigger,
} from "arxatec-ui";
import { useSidebar } from "arxatec-ui/sidebar";
import { cn, getInitials } from "@/utilities";
import type { WorkspaceState } from "@/types";

interface WorkspaceTriggerProps {
  workspace: WorkspaceState;
}

export const WorkspaceTrigger = ({ workspace }: WorkspaceTriggerProps) => {
  const { open } = useSidebar();

  return (
    <DropdownMenuTrigger
      asChild
      className={cn(
        "cursor-pointer hover:bg-accent p-1 rounded-md transition-all",
        !open && "w-full p-0"
      )}
    >
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
          <Avatar
            key={`${workspace?.id}-${workspace?.avatar ?? "no-avatar"}`}
            className="size-7"
          >
            {workspace?.avatar && <AvatarImage src={workspace.avatar} />}
            <AvatarFallback key={workspace?.id}>
              {getInitials(workspace?.name)}
            </AvatarFallback>
          </Avatar>
          <div className={cn(!open && "hidden")}>
            <p className="font-normal text-sm line-clamp-1">
              {workspace?.name}
            </p>
          </div>
        </div>
        <ChevronsUpDown className={cn("size-4 shrink-0", !open && "hidden")} />
      </div>
    </DropdownMenuTrigger>
  );
};
