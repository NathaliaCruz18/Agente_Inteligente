import {
  Button,
  ButtonGroup,
  CircleHelpIcon,
  ScrollArea,
  Separator,
} from "arxatec-ui";
import { getCase } from "@/modules/cases/features/view_case/services";
import { useArchiveCase } from "@/modules/cases/features/view_cases/hooks";
import { DeleteCaseDialog } from "@/modules/cases/features/view_cases/components";
import { useCaseParams } from "@/modules/cases/hooks";
import { startCaseViewTour } from "@/modules/cases/features/view_case/tour";
import {
  CASE_VIEW_TAB_TO_SLUG,
  caseViewSlugToTab,
  type CaseViewSectionSlug,
} from "@/modules/cases/features/view_case/constants";
import { caseViewTourAdvanceIfSameTabClicked } from "@/modules/cases/features/view_case/tour";
import { CASE_VIEW_TOUR_ELEMENT_IDS } from "@/modules/cases/features/view_case/tour";
import { RouteHelpers } from "@/routes/routes";
import { cn } from "@/utilities";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArchiveIcon,
  Banknote,
  CalendarDays,
  ChartLine,
  Clock,
  Folder,
  Info,
  Notebook,
  PanelLeftClose,
  PencilIcon,
  Trash2,
  User2,
  Users2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

interface Props {
  pathname: string;
  panelOpen: boolean;
  setPanelOpen: (panelOpen: boolean) => void;
}

export const PanelContent: React.FC<Props> = ({
  pathname,
  panelOpen,
  setPanelOpen,
}) => {
  const { workspaceId, caseId } = useCaseParams();
  const navigate = useNavigate();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const { mutateAsync: archiveMut } = useArchiveCase();

  const { data: caseData, isPending: isCasePending } = useQuery({
    queryKey: ["case", workspaceId, caseId],
    queryFn: () => getCase(workspaceId!, caseId!),
    enabled: !!workspaceId && !!caseId,
  });

  const isArchived = caseData?.archived === true;

  const handleArchiveCase = (id: string) => {
    if (!workspaceId) {
      return;
    }
    toast.promise(
      archiveMut(id).then(() =>
        navigate(RouteHelpers.viewCases(workspaceId)),
      ),
      {
        loading: "Archivando caso...",
        success: "Caso archivado correctamente.",
        error: (err: unknown) =>
          err instanceof Error ? err.message : "Error desconocido",
      },
    );
  };

  const sectionPath = (slug: CaseViewSectionSlug) =>
    RouteHelpers.viewCaseSection(workspaceId!, caseId!, slug);

  const mainRoutes: {
    label: string;
    slug: CaseViewSectionSlug;
    path: string;
    icon: typeof Folder;
    tourId?: string;
    show?: boolean;
  }[] = [
    {
      label: "Información",
      slug: CASE_VIEW_TAB_TO_SLUG.information,
      path: sectionPath(CASE_VIEW_TAB_TO_SLUG.information),
      icon: Info,
      tourId: CASE_VIEW_TOUR_ELEMENT_IDS.GENERAL_INFORMATION,
    },
    {
      label: "Resumen",
      slug: CASE_VIEW_TAB_TO_SLUG.summary,
      path: sectionPath(CASE_VIEW_TAB_TO_SLUG.summary),
      icon: ChartLine,
      tourId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_SUMMARY,
    },
    {
      label: "Documentos",
      slug: CASE_VIEW_TAB_TO_SLUG.documents,
      path: sectionPath(CASE_VIEW_TAB_TO_SLUG.documents),
      icon: Folder,
      tourId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_DOCUMENTS,
    },
    {
      label: "Cliente",
      slug: CASE_VIEW_TAB_TO_SLUG.external_client,
      path: sectionPath(CASE_VIEW_TAB_TO_SLUG.external_client),
      icon: User2,
      tourId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_EXTERNAL_CLIENT,
      show: !!caseData?.contact_id,
    },
    {
      label: "Eventos",
      slug: CASE_VIEW_TAB_TO_SLUG.events,
      path: sectionPath(CASE_VIEW_TAB_TO_SLUG.events),
      icon: CalendarDays,
      tourId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_EVENTS,
    },
    {
      label: "Notas",
      slug: CASE_VIEW_TAB_TO_SLUG.notes,
      path: sectionPath(CASE_VIEW_TAB_TO_SLUG.notes),
      icon: Notebook,
      tourId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_NOTES,
    },
    {
      label: "Finanzas",
      slug: CASE_VIEW_TAB_TO_SLUG.finance,
      path: sectionPath(CASE_VIEW_TAB_TO_SLUG.finance),
      icon: Banknote,
      tourId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_FINANCE,
    },
    {
      label: "Entidades",
      slug: CASE_VIEW_TAB_TO_SLUG.entities,
      path: sectionPath(CASE_VIEW_TAB_TO_SLUG.entities),
      icon: Users2,
      tourId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_ENTITIES,
    },
    {
      label: "Cronología",
      slug: CASE_VIEW_TAB_TO_SLUG.timeline,
      path: sectionPath(CASE_VIEW_TAB_TO_SLUG.timeline),
      icon: Clock,
      tourId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_TIMELINE,
    },
  ];

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col">
        {caseId && workspaceId ? (
          <DeleteCaseDialog
            caseId={caseId}
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            onDeleted={
              workspaceId
                ? () => navigate(RouteHelpers.viewCases(workspaceId))
                : undefined
            }
          />
        ) : null}
        <div className="p-2">
          <Button
            variant="secondary"
            className="flex xl:hidden w-fit size-7 items-center justify-center mb-2"
            onClick={() => setPanelOpen(!panelOpen)}
          >
            <PanelLeftClose className="size-4" />
          </Button>
          <div className="">
            <p className="text-sm font-medium text-foreground leading-snug line-clamp-3">
              {isCasePending ? "Cargando…" : caseData?.title ?? "Sin título"}
            </p>
            <div className="mt-2">
              <ButtonGroup className="w-full gap-0!" orientation="vertical">
                <ButtonGroup orientation="horizontal" className="w-full">
                  {!isArchived ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full flex-1 border-b-0 rounded-b-none"
                      size="sm"
                      disabled={!caseId}
                      onClick={() => caseId && handleArchiveCase(caseId)}
                    >
                      <ArchiveIcon className="size-4" />
                      Archivar caso
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full flex-1 border-b-0 rounded-b-none text-destructive hover:bg-destructive/10 hover:text-destructive"
                      size="sm"
                      disabled={!caseId}
                      onClick={() => setDeleteDialogOpen(true)}
                    >
                      <Trash2 className="size-4" />
                      Eliminar caso
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full flex-1 border-b-0 rounded-b-none"
                    size="sm"
                    disabled={!workspaceId || !caseId}
                    onClick={() =>
                      navigate(RouteHelpers.updateCase(workspaceId!, caseId!))
                    }
                  >
                    <PencilIcon className="size-4" />
                    Editar caso
                  </Button>
                </ButtonGroup>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full border-t!"
                  size="sm"
                  onClick={() => {
                    if (!workspaceId || !caseId) return;
                    startCaseViewTour({
                      navigate,
                      workspaceId,
                      caseId,
                    });
                  }}
                >
                  <CircleHelpIcon className="size-4" />
                  Guía
                </Button>
              </ButtonGroup>
            </div>
          </div>
        </div>
        <Separator className="mb-2" />
        <div className="px-2">
          {mainRoutes
            .filter((r) => r.show !== false)
            .map(({ label, path, icon: Icon, tourId, slug }) => (
              <Link key={path} to={path}>
                <Button
                  id={tourId}
                  size="sm"
                  className={cn(
                    "w-full items-center justify-start ",
                    pathname == path ? "font-medium" : "font-normal"
                  )}
                  variant={pathname === path ? "secondary" : "ghost"}
                  onPointerDown={() =>
                    caseViewTourAdvanceIfSameTabClicked(caseViewSlugToTab(slug))
                  }
                >
                  <Icon className="size-4" />
                  {label}
                </Button>
              </Link>
            ))}
        </div>
      </div>
    </ScrollArea>
  );
};
