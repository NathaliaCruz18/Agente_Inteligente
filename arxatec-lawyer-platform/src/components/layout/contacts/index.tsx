import {
  useEnsureSidePanelOpenOnDesktop,
  useTitle,
  useWindowSize,
} from "@/hooks";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MainArea, PanelContacts } from "./components";
import { CreateContactSheet } from "@/modules/contacts/features/view_contacts/components";

export default function ContactsLayout() {
  const [panelOpen, setPanelOpen] = useState<boolean>(false);
  const [createOpen, setCreateOpen] = useState(false);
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
    changeTitle("Contactos - Arxatec");
  }, [changeTitle]);

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <PanelContacts
        panelOpen={panelOpen}
        setPanelOpen={setPanelOpen}
        pathname={pathname}
        width={width}
        onOpenCreateContact={() => setCreateOpen(true)}
      />
      <MainArea
        panelOpen={panelOpen}
        setPanelOpen={setPanelOpen}
        width={width}
      />
      <CreateContactSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </div>
  );
}
