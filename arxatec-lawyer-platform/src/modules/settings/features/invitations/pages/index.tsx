import { useTitle } from "@/hooks";
import { useEffect } from "react";
import { TableInvitations } from "../components";

export default function ViewSettingsInvitationsPage() {
  const { changeTitle } = useTitle();

  useEffect(() => {
    changeTitle("Invitaciones - Arxatec");
  }, []);
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-base font-normal text-primary mb-6">Invitaciones</h1>
      <TableInvitations />
    </div>
  );
}
