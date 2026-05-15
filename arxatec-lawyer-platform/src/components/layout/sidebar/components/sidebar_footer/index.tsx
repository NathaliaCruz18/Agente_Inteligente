import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "arxatec-ui/sidebar";
import {
  Kbd,
  CircleHelpIcon,
  PanelLeftOpenIcon,
  PanelLeftCloseIcon,
  useAnimatedIcon,
  SparklesIcon,
} from "arxatec-ui";
import { useAuth, useOS } from "@/hooks";
import { UserDropdown } from "..";

interface Props {
  setOpenNotificationsSheet: (open: boolean) => void;
}

export const CustomSidebarFooter: React.FC<Props> = ({
  setOpenNotificationsSheet,
}) => {
  const { user } = useAuth();
  const os = useOS();
  const { toggleSidebar, open } = useSidebar();
  const {
    iconRef: helpIconRef,
    onMouseEnter: onHelpIconMouseEnter,
    onMouseLeave: onHelpIconMouseLeave,
  } = useAnimatedIcon();
  const {
    iconRef: sparklesIconRef,
    onMouseEnter: onSparklesIconMouseEnter,
    onMouseLeave: onSparklesIconMouseLeave,
  } = useAnimatedIcon();
  const {
    iconRef: panelIconRef,
    onMouseEnter: onPanelIconMouseEnter,
    onMouseLeave: onPanelIconMouseLeave,
  } = useAnimatedIcon();

  const navigateToHelp = () => {
    window.open("https://wa.me/51912650822", "_blank");
  };

  const navigateToImproveArxatec = () => {
    window.open(
      `https://docs.google.com/forms/d/e/1FAIpQLScmXGtYyqawRZl7b3_9L5wmtiG1T9O8UjYh0b2QU5EZ8j-jPA/viewform?usp=pp_url&entry.1495613744=${user?.email}`,
      "_blank"
    );
  };

  return (
    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            tooltip="Centro de ayuda"
            className="group"
            onClick={navigateToHelp}
          >
            <button
              className="group"
              onMouseEnter={onHelpIconMouseEnter}
              onMouseLeave={onHelpIconMouseLeave}
            >
              <CircleHelpIcon ref={helpIconRef} size={16} />
              Centro de ayuda
            </button>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            tooltip="Mejorar Arxatec"
            className="group"
            onClick={navigateToImproveArxatec}
          >
            <button
              className="group"
              onMouseEnter={onSparklesIconMouseEnter}
              onMouseLeave={onSparklesIconMouseLeave}
            >
              <SparklesIcon ref={sparklesIconRef} size={16} />
              Mejorar Arxatec
            </button>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem className="hidden lg:block">
          <SidebarMenuButton
            asChild
            tooltip={open ? "Colapsar" : "Expandir"}
            className="group"
          >
            <button
              onClick={toggleSidebar}
              className="group flex items-center gap-2 justify-between"
              onMouseEnter={onPanelIconMouseEnter}
              onMouseLeave={onPanelIconMouseLeave}
            >
              <div className="flex items-center gap-2">
                {!open ? (
                  <PanelLeftOpenIcon ref={panelIconRef} size={16} />
                ) : (
                  <PanelLeftCloseIcon ref={panelIconRef} size={16} />
                )}
                <span> {open ? "Colapsar" : "Expandir"}</span>
              </div>
              <Kbd className="text-xs">{os == "mac" ? "⌘B" : "Ctrl + B"}</Kbd>
            </button>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <UserDropdown setOpenNotificationsSheet={setOpenNotificationsSheet} />
      </SidebarMenu>
    </SidebarFooter>
  );
};
