import {
  Button,
  ScrollArea,
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "arxatec-ui";
import { useEnsureSidePanelOpenOnDesktop, useWindowSize } from "@/hooks";
import { useSettingsParams } from "@/modules/settings/hooks";
import { RouteHelpers } from "@/routes/routes";
import { cn } from "@/utilities";
import {
  User2,
  Lock,
  PanelLeftClose,
  PanelRightClose,
  Settings,
  Users,
  Building2,
  Building,
  Mail,
  CreditCard,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";

const SettingsPanelContent: React.FC<{
  pathname: string;
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
}> = ({ pathname, panelOpen, setPanelOpen }) => {
  const { workspaceId } = useSettingsParams();

  const settingsRoutes = [
    {
      label: "Mi cuenta",
      path: RouteHelpers.viewSettingsProfile(workspaceId!),
      icon: User2,
    },
    {
      label: "Preferencias",
      path: RouteHelpers.viewSettingsPreferences(workspaceId!),
      icon: Settings,
    },
    {
      label: "Seguridad",
      path: RouteHelpers.viewSettingsSecurity(workspaceId!),
      icon: Lock,
    },
  ];

  const settingsOrganizationsRoutes = [
    {
      label: "Organizaciones",
      path: RouteHelpers.viewSettingsWorkspaces(workspaceId!),
      icon: Building2,
    },
    {
      label: "Organizacion",
      path: RouteHelpers.viewSettingsWorkspace(workspaceId!),
      icon: Building,
    },
    {
      label: "Miembros",
      path: RouteHelpers.viewSettingsMembers(workspaceId!),
      icon: Users,
    },
    {
      label: "Invitaciones",
      path: RouteHelpers.viewSettingsInvitations(workspaceId!),
      icon: Mail,
    },
    {
      label: "Suscripción",
      path: RouteHelpers.viewSettingsSuscription(workspaceId!),
      icon: CreditCard,
    },
  ];
  return (
    <ScrollArea className="h-full">
      <div className="p-4 flex flex-col">
        <Button
          variant="secondary"
          className=" mb-4 flex xl:hidden w-fit size-7 items-center justify-center"
          onClick={() => setPanelOpen(!panelOpen)}
        >
          <PanelLeftClose className="size-4" />
        </Button>
        <h2 className="mb-4 text-base font-normal text-primary">
          Configuración
        </h2>
        <p className=" mb-2 text-xs text-muted-foreground uppercase tracking-wide">
          Personal
        </p>
        {settingsRoutes.map(({ label, path, icon: Icon }) => (
          <Link key={path} to={path}>
            <Button
              size="sm"
              className="w-full items-center justify-start"
              variant={pathname === path ? "secondary" : "ghost"}
            >
              <Icon />
              {label}
            </Button>
          </Link>
        ))}

        <p className="mt-4 mb-2 text-xs text-muted-foreground uppercase tracking-wide">
          Organizaciones
        </p>
        {settingsOrganizationsRoutes.map(({ label, path, icon: Icon }) => (
          <Link key={path} to={path}>
            <Button
              size="sm"
              className="w-full items-center justify-start"
              variant={pathname === path ? "secondary" : "ghost"}
            >
              <Icon />
              {label}
            </Button>
          </Link>
        ))}
      </div>
    </ScrollArea>
  );
};

export default function SettingsLayout() {
  const [panelOpen, setPanelOpen] = useState<boolean>(false);
  const { width } = useWindowSize();
  const { pathname } = useLocation();

  useEnsureSidePanelOpenOnDesktop(width, panelOpen, setPanelOpen);

  useEffect(() => {
    const value = width >= 1280;
    if (value !== panelOpen) {
      setPanelOpen(value);
    }
  }, [width]);

  const isMobile = width < 1280;

  return (
    <div className="w-full">
      {isMobile ? (
        <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
          <SheetContent
            side="left"
            className="w-80 max-w-xs p-0 [&>button]:hidden"
          >
            <SheetTitle className="sr-only">Panel de configuración</SheetTitle>
            <SheetDescription className="sr-only">
              Panel lateral para navegar entre las opciones de configuración
            </SheetDescription>
            <SettingsPanelContent
              pathname={pathname}
              panelOpen={panelOpen}
              setPanelOpen={setPanelOpen}
            />
          </SheetContent>
        </Sheet>
      ) : (
        <div
          className={cn(
            "w-80 max-w-xs flex-none border-r border-muted bg-card fixed top-0 h-screen transition-all duration-300 z-50",
            panelOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <SettingsPanelContent
            pathname={pathname}
            panelOpen={panelOpen}
            setPanelOpen={setPanelOpen}
          />
        </div>
      )}
      <div
        className={cn(
          panelOpen && width >= 1280 ? "pl-80" : "pl-0",
          "transition-all duration-300"
        )}
      >
        <div className="p-4 xl:p-8">
          <Button
            variant="secondary"
            className="mb-4 flex xl:hidden size-7 items-center justify-center"
            onClick={() => setPanelOpen(!panelOpen)}
          >
            <PanelRightClose className="size-4" />
          </Button>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
