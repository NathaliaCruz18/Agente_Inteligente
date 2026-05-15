import { Button } from "arxatec-ui";
import { RouteHelpers } from "@/routes/routes";
import { ArrowLeftIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import { useTitle } from "@/hooks";
import { Form } from "../components";
import { useCaseParams } from "@/modules/cases/hooks";

export default function UpdateCasePage() {
  const { changeTitle } = useTitle();
  const { workspaceId, caseId } = useCaseParams();

  useEffect(() => {
    changeTitle("Editar expediente - Arxatec");
  }, []);
  return (
    <div className="w-full max-w-5xl p-4 mx-auto  ">
      <Link
        to={RouteHelpers.viewCase(workspaceId!, caseId!)}
        className="flex items-center gap-2 w-fit"
      >
        <Button size="sm" variant="outline" className="border-none bg-accent">
          <ArrowLeftIcon />
          Volver
        </Button>
      </Link>
      <Form />
    </div>
  );
}
