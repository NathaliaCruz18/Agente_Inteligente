import { SidebarHeader } from "arxatec-ui/sidebar";
import { CloseSidebarButton } from "../workspace_menu/components";
import { WorkspaceMenu } from "../workspace_menu";

export const CustomSidebarHeader = () => {
  return (
    <SidebarHeader>
      <CloseSidebarButton />
      <div className="hidden xl:block">
        <WorkspaceMenu />
      </div>
    </SidebarHeader>
  );
};
