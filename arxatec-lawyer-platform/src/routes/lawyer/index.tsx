import { ROUTES, ROUTE_PARAM_NAMES } from "../routes";
import * as pages from "@/modules";
import * as layout from "@/components/layout";
import { Navigate, Outlet } from "react-router-dom";

export const lawyerRoutes = {
  path: "/",
  children: [
    {
      path: ROUTES.Lawyer.ViewCases,
      element: <Outlet />,
      children: [
        {
          element: <layout.Cases />,
          children: [
            { index: true, element: <pages.ViewCasesPage /> },
            {
              path: ROUTES.Lawyer.CreateCase,
              element: <pages.CreateCasePage />,
            },
            {
              path: ROUTES.Lawyer.ExplorerCases,
              element: <pages.ExplorerCasesPage />,
            },
            {
              path: ROUTES.Lawyer.ViewLegalLibrary,
              element: <pages.ViewLegalLibraryPage />,
            },
            {
              path: ROUTES.Lawyer.ViewCasesArchived,
              element: <pages.ViewCasesPage />,
            },
          ],
        },
        {
          path: `:${ROUTE_PARAM_NAMES.caseId}`,
          element: <layout.Case />,
          children: [
            {
              index: true,
              element: (
                <Navigate to={ROUTES.Lawyer.ViewCaseDefaultSection} replace />
              ),
            },
            {
              path: "actualizar",
              element: <pages.UpdateCasePage />,
            },
            {
              path: `:${ROUTE_PARAM_NAMES.caseSection}`,
              element: <pages.ViewCasePage />,
            },
          ],
        },
      ],
    },
    {
      path: ROUTES.Lawyer.ViewContacts,
      element: <layout.Contacts />,
      children: [
        { index: true, element: <pages.ViewContactsPage /> },
        {
          path: ROUTES.Lawyer.ViewContactsByTag,
          element: <pages.ViewContactsPage />,
        },
        {
          path: ROUTES.Lawyer.ViewContactsArchived,
          element: <pages.ViewContactsPage />,
        },
      ],
    },
    {
      path: ROUTES.Lawyer.ViewCalendar,
      element: <pages.ViewCalendarPage />,
    },
    {
      path: ROUTES.Lawyer.ViewTasks,
      element: <layout.Tasks />,
      children: [
        {
          path: ROUTES.Lawyer.ViewTask,
          element: <pages.ViewTasksPage />,
        },
      ],
    },
    {
      path: ROUTES.Lawyer.ViewFinances,
      element: <pages.ViewFinancesPage />,
    },
    {
      path: ROUTES.Lawyer.ViewDocuments,
      element: <layout.Documents />,
      children: [
        {
          path: ROUTES.Lawyer.ViewDocument,
          element: <pages.ViewDocumentsPage />,
        },
      ],
    },
    {
      path: ROUTES.Lawyer.ViewAssistant,
      element: <layout.Assistant />,
      children: [
        {
          path: ROUTES.Lawyer.ViewAssistantChat,
          element: <pages.ChatAssistantPage />,
        },
      ],
    },
    {
      path: ROUTES.Lawyer.ViewSettings,
      element: <layout.Settings />,
      children: [
        {
          path: ROUTES.Lawyer.ViewSettingsProfile,
          element: <pages.ViewSettingsProfilePage />,
        },
        {
          path: ROUTES.Lawyer.ViewSettingsSecurity,
          element: <pages.ViewSettingsSecurityPage />,
        },
        {
          path: ROUTES.Lawyer.ViewSettingsInvitations,
          element: <pages.ViewSettingsInvitationsPage />,
        },
        {
          path: ROUTES.Lawyer.ViewSettingsPreferences,
          element: <pages.ViewSettingsPreferencesPage />,
        },
        {
          path: ROUTES.Lawyer.ViewSettingsSuscription,
          element: <pages.ViewSettingsSuscriptionPage />,
        },
        {
          path: ROUTES.Lawyer.ViewSettingsMembers,
          element: <pages.ViewSettingsMembersPage />,
        },
        {
          path: ROUTES.Lawyer.ViewSettingsWorkspace,
          element: <pages.ViewSettingsWorkspacePage />,
        },
        {
          path: ROUTES.Lawyer.ViewSettingsWorkspaces,
          element: <pages.ViewSettingsWorkspacesPage />,
        },
      ],
    },
  ],
};
