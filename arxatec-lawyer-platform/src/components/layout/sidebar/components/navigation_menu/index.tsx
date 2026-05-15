import React, { useState } from "react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
} from "arxatec-ui/sidebar";
import { NavigationItem } from "..";
import { getLawyerNavigation } from "../../constants";
import { useWorkspace } from "@/hooks";

export const NavigationMenu: React.FC = () => {
  const { workspaceId } = useWorkspace();
  const navigation = getLawyerNavigation(workspaceId!);

  const [openCollapsibles, setOpenCollapsibles] = useState<
    Record<string, boolean>
  >(() => {
    const initial: Record<string, boolean> = {};
    navigation.forEach((item) => {
      if (item.children) {
        initial[item.title] = true;
      }
    });
    return initial;
  });

  const toggleCollapsible = (title: string) => {
    setOpenCollapsibles((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {navigation.map((item) => (
            <React.Fragment key={item.title}>
              <NavigationItem
                item={item}
                isOpen={openCollapsibles[item.title]}
                onToggle={() => toggleCollapsible(item.title)}
              />
            </React.Fragment>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};
