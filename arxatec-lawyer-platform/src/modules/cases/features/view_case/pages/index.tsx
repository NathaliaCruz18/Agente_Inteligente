import { RouteHelpers } from "@/routes/routes";
import { Navigate } from "react-router-dom";
import { CaseDetail } from "../components";
import { useCaseParams } from "@/modules/cases/hooks";
import { isValidCaseViewSectionSlug } from "@/modules/cases/features/view_case/constants";

export default function ViewCasePage() {
  const { workspaceId, caseId, caseSection } = useCaseParams();

  if (!workspaceId || !caseId) {
    return null;
  }

  if (!caseSection || !isValidCaseViewSectionSlug(caseSection)) {
    return <Navigate to={RouteHelpers.viewCase(workspaceId, caseId)} replace />;
  }

  return (
    <div className="w-full">
      <CaseDetail />
    </div>
  );
}
