import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "arxatec-ui";
import { Ellipsis, PenLine, Trash2 } from "lucide-react";
import { useState } from "react";
import { ChangeTitleDialog, DeleteConversationDialog } from "../../..";
import { useChatAssistant } from "../../../../context";

interface Props {
  conversationId: string;
}

export const HeaderMessages: React.FC<Props> = ({ conversationId }) => {
  const { conversationTitle } = useChatAssistant();
  const [open, setOpen] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);

  return (
    <div className="sticky top-0 left-0 right-0 z-10 w-full bg-background/70 px-4 py-1 backdrop-blur-md">
      <div className="mx-auto grid w-full max-w-3xl grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div aria-hidden className="min-w-0" />
        <div className="flex justify-center justify-self-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost">
                <h2 className="text-sm font-medium">{conversationTitle}</h2>
                <Ellipsis className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem className="gap-2" onClick={() => setOpen(true)}>
                <PenLine className="size-4" />
                Editar título
              </DropdownMenuItem>
              <DropdownMenuItem
                className="gap-2"
                variant="destructive"
                onClick={() => setOpenDelete(true)}
              >
                <Trash2 className="size-4" />
                Eliminar conversación
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex min-w-0 justify-end"></div>
      </div>
      <ChangeTitleDialog
        open={open}
        setOpen={setOpen}
        id={conversationId}
        initialTitle={conversationTitle ?? "Nueva consulta"}
      />
      <DeleteConversationDialog
        open={openDelete}
        setOpen={setOpenDelete}
        id={conversationId}
      />
    </div>
  );
};
