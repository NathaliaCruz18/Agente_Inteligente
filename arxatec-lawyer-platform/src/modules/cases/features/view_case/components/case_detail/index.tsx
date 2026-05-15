import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Documents,
  ExternalClient,
  Information,
  Events,
  Notes,
  Finances,
  Entities,
  Timeline,
  Summary,
} from "..";
import { getCase } from "../../services";
import { useTitle } from "@/hooks/use_title";
import { useCaseParams } from "@/modules/cases/hooks";
import {
  caseViewSlugToTab,
  isValidCaseViewSectionSlug,
} from "@/modules/cases/features/view_case/constants";
import { RouteHelpers } from "@/routes/routes";
import { caseViewTourResolveTabChange } from "../../tour";

export const CaseDetail = () => {
  const navigate = useNavigate();
  const { caseId, workspaceId, caseSection } = useCaseParams();
  const prevSlugRef = useRef(caseSection);

  const activeTab =
    caseSection && isValidCaseViewSectionSlug(caseSection)
      ? caseViewSlugToTab(caseSection)
      : "documents";

  const { changeTitle } = useTitle();
  const { data, isPending, isError } = useQuery({
    queryKey: ["case", workspaceId, caseId],
    queryFn: () => getCase(workspaceId!, caseId!),
    enabled: !!caseId,
  });

  useEffect(() => {
    if (!caseSection || !isValidCaseViewSectionSlug(caseSection)) return;
    if (!caseViewTourResolveTabChange(caseViewSlugToTab(caseSection))) {
      navigate(
        RouteHelpers.viewCaseSection(
          workspaceId!,
          caseId!,
          prevSlugRef.current ?? "documentos",
        ),
        { replace: true },
      );
      return;
    }
    prevSlugRef.current = caseSection;
  }, [caseSection, workspaceId, caseId, navigate]);

  useEffect(() => {
    if (!data || isPending) return;
    if (activeTab === "external_client" && !data.contact_id) {
      navigate(RouteHelpers.viewCase(workspaceId!, caseId!), { replace: true });
    }
  }, [data, isPending, activeTab, navigate, workspaceId, caseId]);

  useEffect(() => {
    if (data) {
      changeTitle(`${data?.title} - Arxatec`);
      return;
    }
    changeTitle("Ver caso - Arxatec");
  }, [data, isPending, changeTitle]);

  return (
    <div className="mt-0">
      {activeTab === "information" && (
        <Information isPending={isPending} isError={isError} data={data} />
      )}
      {activeTab === "documents" && (
        <Documents folderId={data?.folder_id || undefined} />
      )}
      {activeTab === "external_client" && data?.contact_id && (
        <ExternalClient id={data.contact_id} />
      )}
      {activeTab === "events" && <Events />}
      {activeTab === "notes" && <Notes />}
      {activeTab === "finance" && <Finances />}
      {activeTab === "entities" && <Entities />}
      {activeTab === "timeline" && <Timeline />}
      {activeTab === "summary" && <Summary />}
    </div>
  );
};
