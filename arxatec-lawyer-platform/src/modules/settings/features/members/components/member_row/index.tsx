import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  TableCell,
  TableRow,
} from "arxatec-ui";
import { Ellipsis, MinusIcon, Trash2, UserRoundPen } from "lucide-react";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import {
  WorkspaceRolesLabel,
  WORKSPACE_ROLES,
  type WorkspaceRole,
} from "@/types";
import { getInitials } from "@/utilities";
import type { Member } from "../../types";
import { useUpdateMemberRole, useRemoveMember } from "../../hooks";
import { useAuth } from "@/hooks";

interface MemberRowProps {
  member: Member;
  canManageMembers: boolean;
}

export const MemberRow = ({ member, canManageMembers }: MemberRowProps) => {
  const { updateMemberRoleAsync } = useUpdateMemberRole();
  const { removeMemberAsync, isPending: isRemoving } = useRemoveMember();
  const { user } = useAuth();

  // Verificar si el miembro es el usuario actual
  const isCurrentUser = member.user_id === user?.id;

  // Solo mostrar el dropdown si el usuario puede gestionar miembros Y no es el usuario actual
  const canShowDropdown = canManageMembers && !isCurrentUser;

  const handleUpdateRole = async (role: WorkspaceRole) => {
    if (member.role === role) return;
    await updateMemberRoleAsync({
      memberId: member.user_id,
      role,
    });
  };

  const handleRemoveMember = async () => {
    await removeMemberAsync({ memberId: member.user_id });
  };
  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-2">
          <Avatar className="size-7">
            {member.user.profile_image && (
              <AvatarImage src={member.user.profile_image} />
            )}
            <AvatarFallback className="uppercase text-primary">
              {getInitials(
                `${member.user.first_name} ${member.user.last_name}`
              )}
            </AvatarFallback>
          </Avatar>
          <span>
            {member.user.first_name} {member.user.last_name}
          </span>
        </div>
      </TableCell>
      <TableCell className="!w-[250px] min-w-[250px]">
        <p className="text-sm text-muted-foreground">{member.user.email}</p>
      </TableCell>
      <TableCell className="w-[100px] min-w-[100px]">
        <p className="text-sm text-muted-foreground">
          {WorkspaceRolesLabel[member.role]}
        </p>
      </TableCell>
      <TableCell className="w-[200px] min-w-[200px]">
        <p className="text-sm text-muted-foreground">
          {formatDate(member.created_at, "dd MMM yyyy", {
            locale: es,
          })}
        </p>
      </TableCell>
      <TableCell className="flex items-center justify-center w-[50px] h-full aspect-square">
        {canShowDropdown ? (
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
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="gap-2 flex items-center">
                  <UserRoundPen className="size-4" />
                  <span>Cambiar de rol</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem
                    onClick={() => handleUpdateRole(WORKSPACE_ROLES.ADMIN)}
                    disabled={member.role === WORKSPACE_ROLES.ADMIN}
                  >
                    <span>Convertir a administrador</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleUpdateRole(WORKSPACE_ROLES.MEMBER)}
                    disabled={member.role === WORKSPACE_ROLES.MEMBER}
                  >
                    <span>Convertir a miembro</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleUpdateRole(WORKSPACE_ROLES.OWNER)}
                    disabled={member.role === WORKSPACE_ROLES.OWNER}
                  >
                    <span>Convertir a dueño</span>
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>

              <DropdownMenuItem
                variant="destructive"
                onClick={handleRemoveMember}
                disabled={isRemoving}
              >
                <Trash2 className="size-4" />
                <span>Eliminar miembro</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <MinusIcon className="size-4 mx-auto" />
        )}
      </TableCell>
    </TableRow>
  );
};
