import { ChevronsUpDown } from "lucide-react";
import {
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "arxatec-ui/sidebar";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  DropdownMenu,
  DropdownMenuTrigger,
} from "arxatec-ui";
import { useAuth } from "@/hooks";
import { UserMenu } from "../";

interface Props {
  setOpenNotificationsSheet: (open: boolean) => void;
}

export const UserDropdown: React.FC<Props> = ({
  setOpenNotificationsSheet,
}) => {
  const { user } = useAuth();
  const { open } = useSidebar();

  return (
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton size="lg">
            {open ? (
              <div className="space-y-1 w-full">
                <div className="flex items-center gap-2 justify-between w-full">
                  <div className="flex items-center justify-start gap-2">
                    <Avatar
                      key={`${user?.id}-${user?.profile_image ?? "no-image"}`}
                    >
                      {user?.profile_image && (
                        <AvatarImage src={user.profile_image} />
                      )}
                      <AvatarFallback>
                        {user?.name?.split(" ")[0].charAt(0)}
                        {user?.name?.split(" ")[1].charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-xs truncate">
                      <p>{user?.name}</p>
                      <p className="text-secondary-foreground truncate">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <ChevronsUpDown className="size-4 shrink-0 " />
                </div>
              </div>
            ) : (
              <Avatar
                className="w-full h-full"
                key={`${user?.id}-${user?.profile_image ?? "no-image"}`}
              >
                {user?.profile_image && (
                  <AvatarImage src={user.profile_image} />
                )}
                <AvatarFallback>
                  {user?.name?.split(" ")[0].charAt(0)}
                  {user?.name?.split(" ")[1].charAt(0)}
                </AvatarFallback>
              </Avatar>
            )}
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <UserMenu
          open={open}
          setOpenNotificationsSheet={setOpenNotificationsSheet}
        />
      </DropdownMenu>
    </SidebarMenuItem>
  );
};
