import {
  CalendarDaysIcon,
  ChartPieIcon,
  FoldersIcon,
  LayersIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  UsersIcon,
} from "arxatec-ui";
import type { NavigationItemData } from "../types";
import { RouteHelpers } from "@/routes/routes";

export const getLawyerNavigation = (
  workspaceId: string
): NavigationItemData[] => [
  {
    title: "Nueva consulta",
    url: RouteHelpers.viewAssistantChat(workspaceId, "nuevo"),
    icon: SearchIcon,
    beta: true,
  },
  {
    title: "Expedientes",
    icon: LayersIcon,
    url: RouteHelpers.viewCases(workspaceId),
  },
  {
    title: "Contactos",
    url: RouteHelpers.viewContacts(workspaceId),
    icon: UsersIcon,
  },
  {
    title: "Calendario",
    url: RouteHelpers.viewCalendar(workspaceId),
    icon: CalendarDaysIcon,
  },
  {
    title: "Tareas",
    url: RouteHelpers.viewTasks(workspaceId),
    icon: SlidersHorizontalIcon,
  },
  {
    title: "Documentos",
    url: RouteHelpers.viewDocuments(workspaceId),
    icon: FoldersIcon,
  },
  {
    title: "Finanzas",
    url: RouteHelpers.viewFinances(workspaceId),
    icon: ChartPieIcon,
  },
];
