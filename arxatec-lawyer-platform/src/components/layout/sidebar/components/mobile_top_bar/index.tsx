import { Menu } from "lucide-react";
import { Button } from "arxatec-ui";
import { useSidebar } from "arxatec-ui/sidebar";
import { WorkspaceMenu } from "../workspace_menu";

export const MobileTopBar = () => {
  const { toggleSidebar } = useSidebar();

  return (
    <div className="xl:hidden bg-background border-b px-4 py-2 flex items-center justify-between">
      <div className="max-w-[150px] w-full">
        <WorkspaceMenu />
      </div>
      <Button variant="secondary" onClick={toggleSidebar} className="size-7">
        <Menu />
      </Button>
    </div>
  );
};
