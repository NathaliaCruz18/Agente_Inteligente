import { Button } from "arxatec-ui";
import { InviteMemberDialog, TableMembers } from "../components";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useTitle } from "@/hooks";

export default function ViewSettingsMembersPage() {
  const { changeTitle } = useTitle();
  const [openInviteMemberDialog, setOpenInviteMemberDialog] = useState(false);

  useEffect(() => {
    changeTitle("Miembros de la organización - Arxatec");
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-base font-normal text-primary">
          Miembros de la organización
        </h1>
        <Button size="sm" onClick={() => setOpenInviteMemberDialog(true)}>
          <Plus className="size-4" /> Invitar miembro
        </Button>
      </div>

      <TableMembers />
      <InviteMemberDialog
        open={openInviteMemberDialog}
        setOpen={setOpenInviteMemberDialog}
      />
    </div>
  );
}
