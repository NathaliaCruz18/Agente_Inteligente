import { CircleUserRound } from "lucide-react";
import type { TaskResume } from "@/types";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Popover,
  PopoverTrigger,
} from "arxatec-ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";
import { useTasksParams } from "@/modules/tasks/hooks";
import { getMembers } from "@/modules/settings/features/members/service";
import type { Member } from "@/modules/settings/features/members/types";
import { MemberSearchCommand } from "@/modules/tasks/features/view_tasks/components/select_member/components";
import { updateTaskDetailed } from "@/modules/tasks/features/view_tasks/services";

interface Props {
  task: TaskResume;
  columnId: string;
}

export const TaskAssignPopover = ({ task, columnId }: Props) => {
  const { workspaceId } = useTasksParams();
  const queryClient = useQueryClient();
  const [openAssignPopover, setOpenAssignPopover] = useState(false);

  const onSuccess = () =>
    queryClient.invalidateQueries({ queryKey: ["columns"] });

  const { mutateAsync: mutateAssignAsync } = useMutation({
    mutationFn: ({
      id,
      assigned_to_user_id,
    }: {
      id: string;
      assigned_to_user_id: string | null;
    }) =>
      updateTaskDetailed(
        workspaceId!,
        { title: task.title, column_id: columnId, assigned_to_user_id },
        id
      ),
  });

  const { data: members = [] } = useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: () => getMembers(workspaceId!),
    enabled: !!workspaceId && openAssignPopover,
  });

  const handleAssign = (member: Member | null) => {
    setOpenAssignPopover(false);
    toast.promise(
      mutateAssignAsync(
        {
          id: task.id,
          assigned_to_user_id: member?.user_id ?? null,
        },
        { onSuccess }
      ),
      {
        success: member
          ? "Asignado correctamente."
          : "Asignación removida correctamente.",
        error: "Error al actualizar la asignación.",
        loading: "Actualizando asignación...",
      }
    );
  };

  return (
    <Popover open={openAssignPopover} onOpenChange={setOpenAssignPopover}>
      <PopoverTrigger asChild>
        {task.assigned_to ? (
          <Button
            variant="ghost"
            className="size-6 p-0! border border-border hover:bg-accent"
          >
            <Avatar className="size-6 border dark:border-input">
              <AvatarImage src={task.assigned_to?.profile_image ?? undefined} />
              <AvatarFallback className="bg-background hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:hover:bg-input/50">
                {task.assigned_to?.first_name?.charAt(0) ?? ""}
                {task.assigned_to?.last_name?.charAt(0) ?? ""}
              </AvatarFallback>
            </Avatar>
          </Button>
        ) : (
          <Button
            variant="outline"
            className="shadow-none border-border bg-background size-6"
            size="sm"
          >
            <CircleUserRound className="size-3" />
          </Button>
        )}
      </PopoverTrigger>
      <MemberSearchCommand
        members={members}
        onSelect={(member) => handleAssign(member)}
      />
    </Popover>
  );
};
