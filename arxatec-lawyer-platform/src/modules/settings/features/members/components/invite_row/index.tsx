import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  TableCell,
  TableRow,
} from "arxatec-ui";
import { Ellipsis, MinusIcon, SendHorizonal, XIcon } from "lucide-react";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/utilities";
import {
  INVITATION_STATUS,
  InvitationStatusLabel,
  WorkspaceRolesLabel,
} from "@/types";
import { getInitials } from "@/utilities";
import { getInvitationStatusVariant } from "../../utilities";
import type { Guest } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cancelInvitation } from "../../service";
import { useSettingsParams } from "@/modules/settings/hooks";
import { toast } from "sonner";
import { useInviteMember } from "../../hooks";

interface InviteRowProps {
  invitation: Guest;
  canManageMembers: boolean;
}

export const InviteRow = ({ invitation, canManageMembers }: InviteRowProps) => {
  const isExpired = new Date(invitation.expires_at) < new Date();
  const { workspaceId } = useSettingsParams();
  const queryClient = useQueryClient();
  const { inviteMemberAsync } = useInviteMember(
    invitation.email,
    invitation.role
  );

  const { mutateAsync } = useMutation({
    mutationFn: () => cancelInvitation(invitation.id, workspaceId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invitations", workspaceId] });
    },
  });

  const handleResendInvitation = async () => {
    const toastId = toast.loading("Volviendo a invitar...");
    try {
      await inviteMemberAsync();
      toast.success("Invitación enviada correctamente", { id: toastId });
    } catch {
      toast.dismiss(toastId);
    }
  };

  const handleCancelInvitation = async () => {
    toast.promise(mutateAsync(), {
      loading: "Cancelando invitación...",
      success: "Invitación cancelada correctamente",
      error: "Error al cancelar la invitación",
    });
  };

  return (
    <TableRow
      className={cn(
        (invitation.status === INVITATION_STATUS.EXPIRED || isExpired) &&
          "opacity-60"
      )}
    >
      <TableCell className="!w-[250px] min-w-[250px] max-w-[250px]">
        <div className="flex items-center gap-2">
          <Avatar className="size-7">
            <AvatarFallback className="uppercase text-primary">
              {getInitials(invitation.email)}
            </AvatarFallback>
          </Avatar>
          <div className="flex items-center gap-1 overflow-hidden min-w-0">
            <p className="text-sm text-muted-foreground truncate min-w-0 flex-1">
              {invitation.email}
            </p>
            <Badge
              variant={getInvitationStatusVariant(invitation.status)}
              className="w-fit text-xs shrink-0"
            >
              {InvitationStatusLabel[invitation.status]}
            </Badge>
          </div>
        </div>
      </TableCell>
      <TableCell className="!w-[250px] min-w-[250px]">
        {invitation.email}
      </TableCell>
      <TableCell className="w-[100px] min-w-[100px]">
        <p className="text-sm text-muted-foreground">
          {WorkspaceRolesLabel[invitation.role]}
        </p>
      </TableCell>
      <TableCell className="w-[200px] min-w-[200px]">
        <p className="text-sm text-muted-foreground">
          {formatDate(invitation.created_at, "dd MMMM yyyy", {
            locale: es,
          })}
        </p>
      </TableCell>
      <TableCell className="flex items-center justify-center w-[50px] h-full aspect-square">
        {canManageMembers ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              asChild
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <Button
                variant="secondary"
                size="icon"
                className="flex mx-auto size-7"
              >
                <Ellipsis className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {new Date(invitation.expires_at) < new Date() && (
                <DropdownMenuItem onClick={handleResendInvitation}>
                  <SendHorizonal className="size-4" />
                  <span>Volver a invitar</span>
                </DropdownMenuItem>
              )}
              {invitation.status === INVITATION_STATUS.PENDING && (
                <DropdownMenuItem
                  variant="destructive"
                  onClick={handleCancelInvitation}
                >
                  <XIcon className="size-4" />
                  <span>Cancelar invitación</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <MinusIcon className="size-4 mx-auto" />
        )}
      </TableCell>
    </TableRow>
  );
};
