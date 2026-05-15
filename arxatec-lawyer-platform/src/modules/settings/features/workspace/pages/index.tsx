import { useTitle } from "@/hooks";
import { useEffect } from "react";
import { IdentitySection } from "../components";

export default function ViewSettingsWorkspacePage() {
  const { changeTitle } = useTitle();

  useEffect(() => {
    changeTitle("Mi organización - Arxatec");
  }, []);
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-base font-normal text-primary mb-6">
        Mi organización
      </h1>
      <IdentitySection />
    </div>
  );
}
