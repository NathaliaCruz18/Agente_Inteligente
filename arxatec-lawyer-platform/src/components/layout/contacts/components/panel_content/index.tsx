import { Button, ScrollArea, Separator } from "arxatec-ui";
import { RouteHelpers } from "@/routes/routes";
import { cn } from "@/utilities";
import { useClientsParams } from "@/modules/contacts/hooks";
import { Link } from "react-router-dom";
import { PanelLeftClose, Users, UserPlus, Archive } from "lucide-react";
import { ContactTagsSection } from "../contact_tags_section";

interface Props {
  pathname: string;
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
  onOpenCreateContact: () => void;
}

export const PanelContent: React.FC<Props> = ({
  pathname,
  panelOpen,
  setPanelOpen,
  onOpenCreateContact,
}) => {
  const { workspaceId } = useClientsParams();

  const directoryPath =
    workspaceId != null ? RouteHelpers.viewContacts(workspaceId) : "";

  const archivedPath =
    workspaceId != null ? RouteHelpers.viewContactsArchived(workspaceId) : "";

  const isDirectoryActive = directoryPath !== "" && pathname === directoryPath;

  const isRouteActive = (routePath: string) => {
    if (routePath === directoryPath) return isDirectoryActive;
    if (archivedPath && routePath === archivedPath) {
      return pathname === archivedPath;
    }
    return pathname === routePath;
  };

  const mainRoutes: { label: string; path: string; icon: typeof Users }[] = [
    {
      label: "Directorio",
      path: directoryPath,
      icon: Users,
    },
    {
      label: "Archivados",
      path: archivedPath,
      icon: Archive,
    },
  ];

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col">
        <div className="p-2">
          <Button
            variant="secondary"
            className="flex xl:hidden w-fit size-7 items-center justify-center mb-2"
            onClick={() => setPanelOpen(!panelOpen)}
          >
            <PanelLeftClose className="size-4" />
          </Button>
          <div>
            <div>
              <Button
                type="button"
                className="w-full"
                size="sm"
                disabled={!workspaceId}
                onClick={onOpenCreateContact}
              >
                <UserPlus className="size-4" />
                Nuevo contacto
              </Button>
            </div>
          </div>
        </div>
        <div className="px-2">
          {directoryPath
            ? mainRoutes.map(({ label, path, icon: Icon }) =>
                path ? (
                  <Link key={label} to={path}>
                    <Button
                      size="sm"
                      className={cn(
                        "w-full items-center justify-start",
                        isRouteActive(path) ? "font-medium" : "font-normal"
                      )}
                      variant={isRouteActive(path) ? "secondary" : "ghost"}
                    >
                      <Icon className="size-4" />
                      {label}
                    </Button>
                  </Link>
                ) : (
                  <Button
                    key={label}
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled
                    className="w-full items-center justify-start opacity-60"
                  >
                    <Icon className="size-4" />
                    {label}
                  </Button>
                )
              )
            : null}
        </div>
        <Separator className="my-2" />
        <ContactTagsSection />
      </div>
    </ScrollArea>
  );
};
