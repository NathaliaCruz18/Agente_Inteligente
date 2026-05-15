import {
  AsyncBoundary,
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "arxatec-ui";
import { MailIcon, Menu, UserIcon } from "lucide-react";
import { getInvitations, getMembers } from "../../service";
import { useQuery } from "@tanstack/react-query";
import { useSettingsParams } from "@/modules/settings/hooks";
import { useMemo } from "react";
import type { TableRowItem } from "../../types";
import { LoadingState, ErrorState, InviteRow, OwnerRow, MemberRow } from "../";
import { WORKSPACE_ROLES } from "@/types";
import { useWorkspace } from "@/hooks";

export const TableMembers = () => {
  const { workspaceId } = useSettingsParams();
  const { workspace } = useWorkspace();
  const {
    data: members,
    isPending: isPendingMembers,
    isError: isErrorMembers,
  } = useQuery({
    queryKey: ["members", workspaceId],
    queryFn: () => getMembers(workspaceId!),
  });
  const {
    data: invitations,
    isPending: isPendingInvitations,
    isError: isErrorInvitations,
  } = useQuery({
    queryKey: ["invitations", workspaceId],
    queryFn: () => getInvitations(workspaceId!),
  });

  const canManageMembers =
    workspace?.rol === WORKSPACE_ROLES.ADMIN ||
    workspace?.rol === WORKSPACE_ROLES.OWNER;

  const combinedData = useMemo<TableRowItem[]>(() => {
    const membersWithType: TableRowItem[] = (members || []).map((member) => ({
      ...member,
      type: "member" as const,
    }));

    const invitationsWithType: TableRowItem[] = (invitations || []).map(
      (invitation) => ({
        ...invitation,
        type: "invitation" as const,
      })
    );

    return [...membersWithType, ...invitationsWithType];
  }, [members, invitations]);

  return (
    <AsyncBoundary
      isLoading={isPendingMembers || isPendingInvitations}
      isError={isErrorMembers || isErrorInvitations}
      data={combinedData}
      ErrorComponent={<ErrorState />}
      LoadingComponent={<LoadingState />}
    >
      {(items) => (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-full">
                <span className="flex items-center gap-2">
                  <UserIcon className="size-4 text-muted-foreground" />
                  Nombre completo
                </span>
              </TableHead>
              <TableHead className="w-[250px] min-w-[250px]">
                <span className="flex items-center gap-2">
                  <MailIcon className="size-4 text-muted-foreground" />
                  Email
                </span>
              </TableHead>
              <TableHead className="w-[100px] min-w-[100px]">Rol</TableHead>
              <TableHead className="w-[200px] min-w-[200px]">
                Ingresado
              </TableHead>
              <TableHead className="flex items-center justify-center w-[50px]">
                <Menu className="size-4 text-muted-foreground" />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => {
              if (item.type === "invitation") {
                return (
                  <InviteRow
                    key={item.id}
                    invitation={item}
                    canManageMembers={canManageMembers}
                  />
                );
              }

              if (item.role === WORKSPACE_ROLES.OWNER) {
                return <OwnerRow key={item.id} member={item} />;
              }

              return (
                <MemberRow
                  key={item.id}
                  member={item}
                  canManageMembers={canManageMembers}
                />
              );
            })}
          </TableBody>
        </Table>
      )}
    </AsyncBoundary>
  );
};
