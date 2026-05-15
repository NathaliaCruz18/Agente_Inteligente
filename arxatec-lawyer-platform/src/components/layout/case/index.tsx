import { useEnsureSidePanelOpenOnDesktop, useWindowSize } from "@/hooks";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MainArea, PanelCases } from "./components";

export default function CaseLayout() {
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

  return (
    <div className="w-full">
      <PanelCases
        panelOpen={panelOpen}
        setPanelOpen={setPanelOpen}
        pathname={pathname}
        width={width}
      />
      <MainArea
        panelOpen={panelOpen}
        setPanelOpen={setPanelOpen}
        width={width}
      />
    </div>
  );
}
