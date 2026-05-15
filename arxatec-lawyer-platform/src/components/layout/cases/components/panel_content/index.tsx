import { Button, ScrollArea } from "arxatec-ui";
import { RouteHelpers } from "@/routes/routes";
import { cn } from "@/utilities";
import { useCaseParams } from "@/modules/cases/hooks";
import { Link, useNavigate } from "react-router-dom";
import {
  Archive,
  BookOpen,
  FolderOpen,
  FolderPlus,
  PanelLeftClose,
} from "lucide-react";

interface Props {
  pathname: string;
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
}

export const PanelContent: React.FC<Props> = ({
  pathname,
  panelOpen,
  setPanelOpen,
}) => {
  const { workspaceId } = useCaseParams();
  const navigate = useNavigate();

  const listPath =
    workspaceId != null ? RouteHelpers.viewCases(workspaceId) : "";
  const explorerPath =
    workspaceId != null ? RouteHelpers.explorerCases(workspaceId) : "";
  const legalDocumentsPath =
    workspaceId != null ? RouteHelpers.viewLegalLibrary(workspaceId) : "";
  const archivedPath =
    workspaceId != null ? RouteHelpers.viewCasesArchived(workspaceId) : "";

  const isListActive =
    listPath !== "" && (pathname === listPath || pathname === `${listPath}/`);

  const isExplorerActive = explorerPath !== "" && pathname === explorerPath;

  const isLegalDocumentsActive =
    legalDocumentsPath !== "" && pathname === legalDocumentsPath;

  const isArchivedActive = archivedPath !== "" && pathname === archivedPath;

  const isRouteActive = (routePath: string) => {
    if (routePath === listPath) return isListActive;
    if (routePath === explorerPath) return isExplorerActive;
    if (routePath === legalDocumentsPath) return isLegalDocumentsActive;
    if (routePath === archivedPath) return isArchivedActive;
    return pathname === routePath;
  };

  const mainRoutes: {
    label: string;
    path: string;
    icon: typeof FolderOpen;
  }[] = [
    {
      label: "Expedientes",
      path: listPath,
      icon: FolderOpen,
    },

    {
      label: "Biblioteca jurídica",
      path: legalDocumentsPath,
      icon: BookOpen,
    },
    {
      label: "Archivados",
      path: archivedPath,
      icon: Archive,
    },
  ];

  const navigateToCreateCase = () => {
    if (workspaceId) navigate(RouteHelpers.createCase(workspaceId));
  };

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col">
        <div className="p-2">
          <Button
            variant="secondary"
            className="mb-2 flex size-7 items-center justify-center xl:hidden px-0!"
            size="sm"
            onClick={() => setPanelOpen(!panelOpen)}
          >
            <PanelLeftClose className="size-4" />
          </Button>
          <Button
            type="button"
            className="w-full"
            size="sm"
            disabled={!workspaceId}
            onClick={navigateToCreateCase}
          >
            <FolderPlus className="size-4" />
            Nuevo expediente
          </Button>
        </div>

        <div className="px-2">
          {listPath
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
                ) : null
              )
            : null}
        </div>
      </div>
    </ScrollArea>
  );
};
