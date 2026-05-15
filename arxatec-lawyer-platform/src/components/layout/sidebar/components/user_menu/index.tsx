import { Bell, LogOut, Settings, User } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "arxatec-ui";
import { useAuth, useWorkspace } from "@/hooks";
import { RouteHelpers } from "@/routes/routes";
import { useNavigate } from "react-router-dom";

interface Props {
  open: boolean;
  setOpenNotificationsSheet: (open: boolean) => void;
}

export const UserMenu: React.FC<Props> = ({
  open,
  setOpenNotificationsSheet,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navigateToProfile = () => {
    window.open(RouteHelpers.viewPublicProfile(user?.id || ""), "_blank");
  };

  const navigateToSettings = () => {
    navigate(RouteHelpers.viewSettingsProfile(workspaceId!));
  };

  const { workspaceId } = useWorkspace();

  return (
    <DropdownMenuContent side={open ? "top" : "right"} className="w-[250px]">
      <div className="p-2 w-full">
        <div className="flex items-center justify-start gap-2 mb-1 w-full">
          <Avatar>
            {user?.profile_image && <AvatarImage src={user.profile_image} />}
            <AvatarFallback>
              {user?.name?.split(" ")[0].charAt(0)}
              {user?.name?.split(" ")[1].charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="text-xs">
            <p>{user?.name}</p>
            <p className="text-secondary-foreground">{user?.email}</p>
          </div>
        </div>
      </div>
      <DropdownMenuSeparator />

      <DropdownMenuItem
        onClick={() => setOpenNotificationsSheet(true)}
        className="cursor-pointer"
      >
        <Bell />
        <span>Notificaciones</span>
      </DropdownMenuItem>
      <DropdownMenuItem onClick={navigateToSettings} className="cursor-pointer">
        <Settings />
        <span>Configuración</span>
      </DropdownMenuItem>
      <DropdownMenuItem onClick={navigateToProfile} className="cursor-pointer">
        <User />
        <span>Mi perfil público</span>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        variant="destructive"
        onClick={logout}
        className="cursor-pointer"
      >
        <LogOut />
        <span>Cerrar sesión</span>
      </DropdownMenuItem>
    </DropdownMenuContent>
  );
};
