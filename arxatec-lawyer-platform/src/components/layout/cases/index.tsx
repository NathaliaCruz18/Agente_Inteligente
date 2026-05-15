import {
  useEnsureSidePanelOpenOnDesktop,
  useTitle,
  useWindowSize,
} from "@/hooks";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MainArea, PanelCases } from "./components";

export default function CasesLayout() {
  const [panelOpen, setPanelOpen] = useState<boolean>(false);
  const { width } = useWindowSize();
  const { pathname } = useLocation();
  const { changeTitle } = useTitle();

  useEnsureSidePanelOpenOnDesktop(width, panelOpen, setPanelOpen);

  useEffect(() => {
    const value = width >= 1280;
    if (value !== panelOpen) {
      setPanelOpen(value);
    }
  }, [width]);

  useEffect(() => {
    changeTitle("Expedientes - Arxatec");
  }, [changeTitle]);

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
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
