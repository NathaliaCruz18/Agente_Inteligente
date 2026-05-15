import { Button } from "arxatec-ui";
import { RouteHelpers } from "@/routes/routes";
import { ArrowLeftIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import { useTitle } from "@/hooks";
import { Form } from "../components/";
import { useCaseParams } from "@/modules/cases/hooks";

export default function CreateCasePage() {
  const { changeTitle } = useTitle();
  const { workspaceId } = useCaseParams();

  useEffect(() => {
    changeTitle("Crear expediente - Arxatec");
  }, [changeTitle]);
  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl">
      <Link
        to={RouteHelpers.viewCases(workspaceId!)}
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
