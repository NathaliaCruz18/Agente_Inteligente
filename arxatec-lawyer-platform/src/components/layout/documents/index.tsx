import { useEffect, useState, useRef } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { cn } from "@/utilities";
import { useDocumentsParams } from "@/modules/documents/hooks";
import {
  VIEW,
  type View,
} from "@/modules/documents/features/view_documents/types";
import {
  DocumentsPanelProvider,
  useDocumentsPanelContext,
} from "@/modules/documents/features/view_documents/context";
import { PanelDocuments } from "./components";
import { getDocumentRoute } from "@/modules/documents/features/view_documents/utilities";
import { useTitle, useWindowSize } from "@/hooks";

const DocumentsLayoutContent = () => {
  const navigate = useNavigate();
  const { module, workspaceId } = useDocumentsParams();
  const { width } = useWindowSize();
  const { panelOpen, setPanelOpen } = useDocumentsPanelContext();
  const { changeTitle } = useTitle();
  const currentView: View = (module as View) || VIEW.UNIT;
  const [view, setView] = useState<View>(currentView);
  const prevIsMobileRef = useRef<boolean | null>(null);

  useEffect(() => {
    if (module) {
      setView(module as View);
    } else {
      if (workspaceId) {
        navigate(getDocumentRoute(workspaceId, VIEW.UNIT));
      }
    }
  }, [module, navigate, workspaceId]);

  useEffect(() => {
    changeTitle("Documentos - Arxatec");
  }, [changeTitle]);

  useEffect(() => {
    const isMobile = width < 1280;
    const prevIsMobile = prevIsMobileRef.current;

    if (prevIsMobile === null) {
      prevIsMobileRef.current = isMobile;
      if (isMobile) {
        setPanelOpen(false);
      } else {
        setPanelOpen(true);
      }
      return;
    }

    if (prevIsMobile !== isMobile) {
      setPanelOpen(!isMobile);
    }

    prevIsMobileRef.current = isMobile;
  }, [width, setPanelOpen]);

  return (
    <div className="w-full">
      <PanelDocuments
        panelOpen={panelOpen}
        setPanelOpen={setPanelOpen}
        view={view}
        setView={setView}
        width={width}
      />
      <div
        className={cn(
          panelOpen && width >= 1280 ? "pl-80" : "pl-0",
          "transition-all duration-300"
        )}
      >
        <Outlet />
      </div>
    </div>
  );
};

export default function DocumentsLayout() {
  return (
    <DocumentsPanelProvider initialValue={true}>
      <DocumentsLayoutContent />
    </DocumentsPanelProvider>
  );
}
