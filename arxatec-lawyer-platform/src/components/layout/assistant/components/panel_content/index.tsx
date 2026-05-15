import { Button } from "arxatec-ui";
import { PanelLeftClose } from "lucide-react";
import { AssistantMenu, ConversationHistory, CreditUsage } from "../";

export const PanelContent: React.FC<{
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
}> = ({ panelOpen, setPanelOpen }) => {
  return (
    <div className="h-full flex flex-col">
      <div className="px-2 pt-2 flex xl:hidden">
        <Button
          variant="secondary"
          onClick={() => setPanelOpen(!panelOpen)}
          className="size-7 items-center justify-center"
        >
          <PanelLeftClose className="size-4" />
        </Button>
      </div>
      <div className="flex-1 min-h-0 grid grid-rows-[auto_1fr_auto] grid-cols-1">
        <AssistantMenu />
        <ConversationHistory />
        <CreditUsage />
      </div>
    </div>
  );
};
