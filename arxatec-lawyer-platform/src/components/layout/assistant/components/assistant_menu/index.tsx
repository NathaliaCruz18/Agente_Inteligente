import { Button } from "arxatec-ui";
import { useAssistantParams } from "@/modules/assistant/hooks";
import { RouteHelpers } from "@/routes/routes";
import { Search, SquarePen } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ConversationSearchDialog } from "../conversation_search_dialog";

export const AssistantMenu = () => {
  const { pathname } = useLocation();
  const { workspaceId } = useAssistantParams();
  const [searchOpen, setSearchOpen] = useState(false);

  const assistantRoutes = [
    {
      label: "Nueva consulta",
      path: RouteHelpers.viewAssistantChat(workspaceId!, "nuevo"),
      icon: SquarePen,
    },
  ];

  return (
    <div className="p-2 flex flex-col w-full border-b border-border">
      {assistantRoutes.map(({ label, path, icon: Icon }) => (
        <Link key={path} to={path ?? ""}>
          <Button
            className="w-full items-center justify-start font-normal"
            variant={pathname === path ? "secondary" : "ghost"}
            size="sm"
          >
            <Icon className="mr-2 size-4" />
            {label}
          </Button>
        </Link>
      ))}

      <Button
        type="button"
        className="w-full items-center justify-start font-normal"
        size="sm"
        variant="ghost"
        onClick={() => setSearchOpen(true)}
      >
        <Search className="mr-2 size-4" />
        Buscar conversación
      </Button>

      {workspaceId ? (
        <ConversationSearchDialog
          open={searchOpen}
          onOpenChange={setSearchOpen}
          workspaceId={workspaceId}
        />
      ) : null}
    </div>
  );
};
