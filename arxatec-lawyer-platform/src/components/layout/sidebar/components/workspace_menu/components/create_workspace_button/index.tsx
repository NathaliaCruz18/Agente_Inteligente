import { Plus } from "lucide-react";
import { Button } from "arxatec-ui";
import { CreateWorkspaceDialog } from "@/modules/settings/features/workspaces/components";
import { useState } from "react";

export const CreateWorkspaceButton = () => {
  const [openCreateWorkspaceDialog, setOpenCreateWorkspaceDialog] =
    useState(false);
  return (
    <>
      <Button
        className="w-full mt-2"
        variant="secondary"
        size="sm"
        onClick={() => setOpenCreateWorkspaceDialog(true)}
      >
        <Plus />
        Crear nueva organización
      </Button>
      <CreateWorkspaceDialog
        open={openCreateWorkspaceDialog}
        setOpen={setOpenCreateWorkspaceDialog}
      />
    </>
  );
};
