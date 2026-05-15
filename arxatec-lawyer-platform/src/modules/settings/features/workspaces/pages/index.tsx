import { useEffect } from "react";
import { useTitle } from "@/hooks";
import { TableWorkspaces } from "../components";

export default function ViewSettingsWorkspacesPage() {
  const { changeTitle } = useTitle();

  useEffect(() => {
    changeTitle("Mis organizaciones - Arxatec");
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-base font-normal text-primary mb-6">
        Mis organizaciones
      </h1>

      <TableWorkspaces />
    </div>
  );
}
