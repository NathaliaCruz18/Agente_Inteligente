import {
  useEnsureSidePanelOpenOnDesktop,
  useWindowSize,
} from "@/hooks";
import { cn } from "@/utilities";
import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { ChatAssistantProvider } from "@/modules/assistant/features/chat_assistant/context/provider";
import { PanelDesktop, PanelMobile, PanelToggleButton } from "./components";
import { RouteHelpers } from "@/routes/routes";
import { useAssistantParams } from "@/modules/assistant/hooks";

export default function AssistantLayout() {
  const [panelOpen, setPanelOpen] = useState(true);
  const { width } = useWindowSize();
  const isMobile = width < 1280;
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { workspaceId } = useAssistantParams();

  useEnsureSidePanelOpenOnDesktop(width, panelOpen, setPanelOpen);

  useEffect(() => {
    if (!pathname.includes("/asistente/")) {
      navigate(RouteHelpers.viewAssistantChat(workspaceId!, "nuevo"));
    }
  }, [pathname, navigate]);
  return (
    <ChatAssistantProvider>
      <div className="w-full">
        {isMobile ? (
          <PanelMobile panelOpen={panelOpen} setPanelOpen={setPanelOpen} />
        ) : (
          <PanelDesktop panelOpen={panelOpen} setPanelOpen={setPanelOpen} />
        )}
        <div
          className={cn(
            isMobile ? "pl-0" : panelOpen ? "pl-80" : "pl-0",
            "transition-all duration-300 relative"
          )}
        >
          <div className="relative">
            <PanelToggleButton
              isMobile={isMobile}
              setPanelOpen={setPanelOpen}
              panelOpen={panelOpen}
            />

            <Outlet />
          </div>
        </div>
      </div>
    </ChatAssistantProvider>
  );
}
