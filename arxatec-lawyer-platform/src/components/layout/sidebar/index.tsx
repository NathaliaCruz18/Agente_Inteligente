import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import {
  Sidebar as SidebarComponent,
  SidebarContent,
  SidebarInset,
  SidebarProvider,
} from "arxatec-ui/sidebar";
import {
  CustomSidebarFooter,
  CustomSidebarHeader,
  MobileTopBar,
  NavigationMenu,
} from "./components";
import { NotificationsSheet } from "@/modules/notifications/components/notifications_sheet";
import { useWindowSize, useFileProcessing } from "@/hooks";
import { cn } from "@/utilities";

const Sidebar: React.FC = () => {
  const [openNotificationsSheet, setOpenNotificationsSheet] = useState(false);
  const { width } = useWindowSize();
  const isMobile = width < 1280;
  const location = useLocation();
  const entryFromDemo =
    typeof location.state === "object" &&
    location.state !== null &&
    "fromDemo" in location.state &&
    (location.state as { fromDemo?: boolean }).fromDemo === true;

  // Mount Socket.IO file-processing listeners for the entire session
  useFileProcessing();

  return (
    <SidebarProvider className="flex flex-col xl:flex-row">
      <MobileTopBar />
      <SidebarComponent
        variant="sidebar"
        side={!isMobile ? "left" : "right"}
        collapsible="icon"
        className="z-50"
      >
        <CustomSidebarHeader />
        <SidebarContent>
          <NavigationMenu />
        </SidebarContent>
        <CustomSidebarFooter
          setOpenNotificationsSheet={setOpenNotificationsSheet}
        />
      </SidebarComponent>

      <SidebarInset id="sidebar-inset" className="z-10">
        <div className="mx-auto h-full w-full">
          <div
            className={cn(
              "h-full",
              entryFromDemo &&
                "motion-reduce:animate-none animate-in fade-in duration-500",
            )}
          >
            <Outlet />
          </div>
        </div>
      </SidebarInset>

      <NotificationsSheet
        open={openNotificationsSheet}
        setOpen={setOpenNotificationsSheet}
      />
    </SidebarProvider>
  );
};

export default Sidebar;
