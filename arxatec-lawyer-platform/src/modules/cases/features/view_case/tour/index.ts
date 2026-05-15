import { driver } from "driver.js";
import type { DriveStep, Driver } from "driver.js";
import type { NavigateFunction } from "react-router-dom";
import {
  CASE_VIEW_TAB_TO_SLUG,
  type CaseViewTabValue,
} from "@/modules/cases/features/view_case/constants";
import { RouteHelpers } from "@/routes/routes";
import { CASE_VIEW_TOUR_ELEMENT_IDS } from "./constants";

export {
  CASE_VIEW_TOUR_ELEMENT_IDS,
  type CaseViewTourElementId,
} from "./constants";
import type { CaseViewTourTabStepDefinition } from "./types";
import {
  caseViewTourElementSelector,
  createCaseViewTourTabDriveStep,
  queryCaseViewTourElement,
  scrollCaseViewTourTargetIntoView,
} from "./utils";

let pendingTabValue: string | null = null;
let driverRef: Driver | null = null;
let skipTourAdvanceOnNextUrlMatch = false;

let tourNavigation: {
  navigate: NavigateFunction;
  workspaceId: string;
  caseId: string;
} | null = null;

function resetCaseViewTourTabBridge() {
  pendingTabValue = null;
  driverRef = null;
  skipTourAdvanceOnNextUrlMatch = false;
  tourNavigation = null;
}

function syncTourToTabRoute(tabValue: CaseViewTabValue) {
  if (!tourNavigation) return;
  const slug = CASE_VIEW_TAB_TO_SLUG[tabValue];
  const path = RouteHelpers.viewCaseSection(
    tourNavigation.workspaceId,
    tourNavigation.caseId,
    slug
  );
  if (typeof window !== "undefined" && window.location.pathname === path) {
    return;
  }
  skipTourAdvanceOnNextUrlMatch = true;
  tourNavigation.navigate(path, { replace: true });
}

function setTourDriver(d: Driver) {
  driverRef = d;
}

function tabStep(def: CaseViewTourTabStepDefinition): DriveStep {
  const tabValue = def.tabValue as CaseViewTabValue;
  return createCaseViewTourTabDriveStep(def, {
    onHighlight: (d) => {
      setTourDriver(d);
      pendingTabValue = def.tabValue;
      syncTourToTabRoute(tabValue);
    },
    onDeselect: () => {
      pendingTabValue = null;
    },
  });
}

/** Orden y textos de las pestañas del tour (lógica de producto). */
const CASE_VIEW_TOUR_TAB_STEPS_BEFORE_EXTERNAL: CaseViewTourTabStepDefinition[] =
  [
    {
      elementId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_SUMMARY,
      tabValue: "summary",
      title: "Resumen",
      description:
        "Resumen y análisis del caso (por ejemplo generado con asistencia). Úsalo para ver el estado global sin abrir el resto de secciones.",
    },
    {
      elementId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_DOCUMENTS,
      tabValue: "documents",
      title: "Documentos",
      description:
        "Carpeta y archivos del expediente. Sube, organiza y consulta la documentación vinculada al caso.",
    },
  ];

const CASE_VIEW_TOUR_TAB_STEP_EXTERNAL_CLIENT: CaseViewTourTabStepDefinition = {
  elementId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_EXTERNAL_CLIENT,
  tabValue: "external_client",
  title: "Cliente",
  description:
    "Ficha del cliente externo asociado a este caso, cuando está vinculado.",
};

const CASE_VIEW_TOUR_TAB_STEPS_AFTER_EXTERNAL: CaseViewTourTabStepDefinition[] =
  [
    {
      elementId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_EVENTS,
      tabValue: "events",
      title: "Eventos",
      description:
        "Citas, audiencias, plazos y fechas relevantes para hacer seguimiento del calendario del caso.",
    },
    {
      elementId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_NOTES,
      tabValue: "notes",
      title: "Notas",
      description:
        "Notas internas del equipo: acuerdos, estrategia o detalles que no van en la documentación oficial.",
    },
    {
      elementId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_FINANCE,
      tabValue: "finance",
      title: "Finanzas",
      description:
        "Ingresos, gastos y movimientos económicos relacionados con el caso.",
    },
    {
      elementId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_ENTITIES,
      tabValue: "entities",
      title: "Entidades",
      description:
        "Personas físicas, morales u otros sujetos involucrados en el expediente y sus roles.",
    },
    {
      elementId: CASE_VIEW_TOUR_ELEMENT_IDS.TAB_TIMELINE,
      tabValue: "timeline",
      title: "Cronología",
      description:
        "Línea de tiempo de hechos: ordena y consulta los hitos del caso en el tiempo.",
    },
  ];

function buildCaseViewTourSteps(): DriveStep[] {
  const steps: DriveStep[] = [
    {
      element: caseViewTourElementSelector(
        CASE_VIEW_TOUR_ELEMENT_IDS.GENERAL_INFORMATION
      ),
      popover: {
        title: "Información general del caso",
        description:
          "En el panel lateral, la sección «Información» concentra el título, tipo, urgencia, estado, fechas y descripción del caso; desde ahí puedes archivar o editar. Usa «Siguiente» para recorrer el resto de secciones del panel.",
        side: "bottom",
        align: "start",
      },
      onHighlighted: (el, _step, { driver: d }) => {
        setTourDriver(d);
        pendingTabValue = null;
        scrollCaseViewTourTargetIntoView(el);
      },
      onDeselected: () => {
        pendingTabValue = null;
      },
    },
    ...CASE_VIEW_TOUR_TAB_STEPS_BEFORE_EXTERNAL.map(tabStep),
  ];

  if (
    queryCaseViewTourElement(CASE_VIEW_TOUR_ELEMENT_IDS.TAB_EXTERNAL_CLIENT)
  ) {
    steps.push(tabStep(CASE_VIEW_TOUR_TAB_STEP_EXTERNAL_CLIENT));
  }

  steps.push(...CASE_VIEW_TOUR_TAB_STEPS_AFTER_EXTERNAL.map(tabStep));

  return steps;
}

/**
 * Si el tour exige una pestaña concreta, solo acepta ese valor y avanza el tour.
 * Devuelve false para ignorar el cambio (pestaña incorrecta durante el tour).
 */
export function caseViewTourResolveTabChange(nextValue: string): boolean {
  if (pendingTabValue === null) return true;
  if (!driverRef?.isActive()) return true;
  if (skipTourAdvanceOnNextUrlMatch) {
    skipTourAdvanceOnNextUrlMatch = false;
    return true;
  }
  if (nextValue === pendingTabValue) {
    requestAnimationFrame(() => {
      driverRef?.moveNext();
    });
    return true;
  }
  return false;
}

/** Si la pestaña ya estaba seleccionada, Radix no dispara onValueChange; un segundo clic dispara esto. */
export function caseViewTourAdvanceIfSameTabClicked(tabValue: string) {
  if (pendingTabValue !== tabValue || !driverRef?.isActive()) return;
  requestAnimationFrame(() => {
    driverRef?.moveNext();
  });
}

export function startCaseViewTour(options?: {
  navigate: NavigateFunction;
  workspaceId: string;
  caseId: string;
}) {
  requestAnimationFrame(() => {
    if (
      !queryCaseViewTourElement(CASE_VIEW_TOUR_ELEMENT_IDS.GENERAL_INFORMATION)
    ) {
      return;
    }

    tourNavigation =
      options?.navigate && options.workspaceId && options.caseId
        ? {
            navigate: options.navigate,
            workspaceId: options.workspaceId,
            caseId: options.caseId,
          }
        : null;

    const steps = buildCaseViewTourSteps();

    const d = driver({
      popoverClass: "driverjs-shadcn",
      showProgress: true,
      progressText: "{{current}} de {{total}}",
      nextBtnText: "Siguiente",
      prevBtnText: "Anterior",
      doneBtnText: "Listo",
      stageRadius: 10,
      stagePadding: 8,
      overlayOpacity: 0.55,
      allowClose: true,
      smoothScroll: true,
      steps,
      onDestroyed: () => {
        resetCaseViewTourTabBridge();
      },
    });

    d.drive();
  });
}
