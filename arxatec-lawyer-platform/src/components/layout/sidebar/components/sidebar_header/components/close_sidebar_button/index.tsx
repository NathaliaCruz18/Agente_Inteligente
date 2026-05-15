import { X } from "lucide-react";
import { Button } from "arxatec-ui";
import { useSidebar } from "arxatec-ui/sidebar";

export const CloseSidebarButton = () => {
  const { toggleSidebar } = useSidebar();

  return (
    <Button
      size="icon"
      variant="secondary"
      onClick={toggleSidebar}
      className="flex xl:hidden size-7 ml-auto"
    >
      <X />
    </Button>
  );
};
