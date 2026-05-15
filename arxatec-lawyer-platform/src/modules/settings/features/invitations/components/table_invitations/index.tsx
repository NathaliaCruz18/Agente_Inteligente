import { useMutation, useQuery } from "@tanstack/react-query";
import {
  acceptInvitation,
  cancelInvitation,
  getInvitations,
} from "../../services";
import { useSettingsParams } from "@/modules/settings/hooks";
import {
  BuildingIcon,
  CalendarDaysIcon,
  CheckIcon,
  Ellipsis,
  Menu,
  UserIcon,
  XIcon,
} from "lucide-react";
import {
  AsyncBoundary,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "arxatec-ui";
import { getInitials } from "@/utilities";
import { formatDate } from "date-fns";
import { es } from "date-fns/locale";
import { ErrorState, EmptyState, LoadingState } from "../";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export const TableInvitations = () => {
  const { workspaceId } = useSettingsParams();
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useQuery({
    queryKey: ["my-invitations", workspaceId],
    queryFn: () => getInvitations(workspaceId!),
  });
  const { mutateAsync: acceptInvitationAsync } = useMutation({
    mutationFn: (invitationId: string) =>
      acceptInvitation(invitationId, workspaceId!),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["my-invitations", workspaceId],
      });
    },
  });
  const { mutateAsync: cancelInvitationAsync } = useMutation({
    mutationFn: (invitationId: string) =>
      cancelInvitation(invitationId, workspaceId!),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["my-invitations", workspaceId],
      });
    },
  });

  const handleAcceptInvitation = async (invitationId: string) => {
    toast.promise(acceptInvitationAsync(invitationId), {
      loading: "Aceptando invitación...",
      success: "Invitación aceptada correctamente",
      error: "Error al aceptar la invitación",
    });
  };
  const handleCancelInvitation = async (invitationId: string) => {
    toast.promise(cancelInvitationAsync(invitationId), {
      loading: "Cancelando invitación...",
      success: "Invitación cancelada correctamente",
      error: "Error al cancelar la invitación",
    });
  };
  return (
    <>
      <AsyncBoundary
        isLoading={isPending}
        isError={isError}
        data={data}
        ErrorComponent={<ErrorState />}
        LoadingComponent={<LoadingState />}
        EmptyComponent={<EmptyState />}
      >
        {(items) => (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <span className="flex items-center gap-2">
                    <BuildingIcon className="size-4 text-muted-foreground" />
                    Organización
                  </span>
                </TableHead>
                <TableHead className="w-[250px] min-w-[250px]">
                  <span className="flex items-center gap-2">
                    <UserIcon className="size-4 text-muted-foreground" />
                    Invitado por
                  </span>
                </TableHead>
                <TableHead className="w-[200px] min-w-[200px]">
                  <span className="flex items-center gap-2">
                    <CalendarDaysIcon className="size-4 text-muted-foreground" />
                    Fecha de expiración
                  </span>
                </TableHead>
                <TableHead className="w-[50px]!">
                  <span className="flex items-center justify-center gap-2">
                    <Menu className="size-4 text-muted-foreground" />
                  </span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="flex items-center gap-2">
                    <Avatar>
                      {item.workspace?.avatar && (
                        <AvatarImage src={item.workspace.avatar} />
                      )}
                      <AvatarFallback>
                        {getInitials(item.workspace?.name || "N/A")}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium truncate">
                      {item.workspace?.name || "Sin nombre"}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground w-[250px] min-w-[250px]">
                    {item.inviter?.first_name || ""}{" "}
                    {item.inviter?.last_name || ""}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground w-[200px] min-w-[200px]">
                    {formatDate(new Date(item.expires_at), "dd MMMM yyyy", {
                      locale: es,
                    })}
                  </TableCell>
                  <TableCell className="w-[50px] justify-center flex items-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          className="flex mx-auto size-7"
                          variant="secondary"
                          size="icon"
                        >
                          <Ellipsis className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleAcceptInvitation(item.id)}
                        >
                          <CheckIcon className="size-4" />
                          <span>Aceptar invitación</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleCancelInvitation(item.id)}
                          variant="destructive"
                        >
                          <XIcon className="size-4" />
                          <span>Rechazar invitación</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </AsyncBoundary>
    </>
  );
};
