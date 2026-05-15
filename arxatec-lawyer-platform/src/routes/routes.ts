import { generatePath } from "react-router-dom";

/** Nombres de parámetro en rutas (`useParams`, claves de `generatePath`). */
export const ROUTE_PARAM_NAMES = {
  workspaceId: "workspace_id",
  caseId: "case_id",
  caseSection: "case_section",
  tagId: "tag_id",
  spaceId: "space_id",
  module: "module",
  folderId: "folder_id",
  assistantId: "assistant_id",
} as const;

export const ROUTES = {
  Auth: {
    Login: "/ingresar",
    Register: "/registrarse",
    VerifyAccount: "/verificar-cuenta",
    RecoverPassword: "/recuperar-cuenta",
    VerifyPasswordReset: "/verificar-recuperacion",
    ChangePassword: "/cambiar-acceso",
    OAuthCallback: "/oauth/callback",
  },

  Lawyer: {
    // Onboarding
    DemoOnboarding: "/bienvenida",
    LawyerOnboarding: "/introduccion",

    // Cases (hijos literales en el router antes de `:case_id`; ver `lawyer/index.tsx`)
    ViewCases: "/:workspace_id/casos",
    ViewCasesArchived: "/:workspace_id/casos/archivados",
    CreateCase: "/:workspace_id/casos/crear",
    ExplorerCases: "/:workspace_id/casos/explorar",
    ViewCase: `/:workspace_id/casos/:${ROUTE_PARAM_NAMES.caseId}`,
    ViewCaseSection: `/:workspace_id/casos/:${ROUTE_PARAM_NAMES.caseId}/:${ROUTE_PARAM_NAMES.caseSection}`,
    ViewCaseDefaultSection: "documentos",
    UpdateCase: `/:workspace_id/casos/:${ROUTE_PARAM_NAMES.caseId}/actualizar`,
    ViewLegalLibrary: "/:workspace_id/casos/biblioteca-juridica",

    // Contacts
    ViewContacts: "/:workspace_id/contactos",
    ViewContactsByTag: "/:workspace_id/contactos/etiqueta/:tag_id",
    ViewContactsArchived: "/:workspace_id/contactos/archivados",

    // Calendar
    ViewCalendar: "/:workspace_id/calendario",

    // Tasks
    ViewTasks: "/:workspace_id/tareas",
    ViewTask: "/:workspace_id/tareas/:space_id",

    // Documents
    ViewDocuments: "/:workspace_id/documentos",
    ViewDocument: "/:workspace_id/documentos/:module/:folder_id?",

    // Finances
    ViewFinances: "/:workspace_id/finanzas",

    // Assistant
    ViewAssistant: "/:workspace_id/asistente",
    ViewAssistantChat: "/:workspace_id/asistente/:assistant_id",

    // Settings
    ViewSettings: "/:workspace_id/configuracion",
    ViewSettingsProfile: "/:workspace_id/configuracion/cuenta",
    ViewSettingsSecurity: "/:workspace_id/configuracion/seguridad",
    ViewSettingsInvitations: "/:workspace_id/configuracion/invitaciones",
    ViewSettingsPreferences: "/:workspace_id/configuracion/preferencias",
    ViewSettingsSuscription: "/:workspace_id/configuracion/suscripcion",
    ViewSettingsMembers: "/:workspace_id/configuracion/miembros",
    ViewSettingsWorkspace: "/:workspace_id/configuracion/workspace",
    ViewSettingsWorkspaces: "/:workspace_id/configuracion/workspaces",

    // Billing
    ViewPricing: "/planes",
    PurchaseSuccess: "/compra/exitosa",
  },

  Public: {
    ViewPublicProfile: "/perfil/:user_id",
  },

  Error: {
    NotFound: "*",
    PurchaseError: "/compra/fallida",
    NotFoundWorkspace: "/organizacion-no-encontrada",
    Internal: "/500",
  },
};

export const RouteHelpers = {
  // --- LAWYER ROUTES ---

  // Cases
  viewCases: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewCases, { workspace_id: workspaceId }),

  viewCasesArchived: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewCasesArchived, {
      workspace_id: workspaceId,
    }),

  explorerCases: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ExplorerCases, { workspace_id: workspaceId }),

  createCase: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.CreateCase, { workspace_id: workspaceId }),

  viewCase: (workspaceId: string, idOrCode: string) =>
    generatePath(ROUTES.Lawyer.ViewCaseSection, {
      workspace_id: workspaceId,
      [ROUTE_PARAM_NAMES.caseId]: idOrCode,
      [ROUTE_PARAM_NAMES.caseSection]: ROUTES.Lawyer.ViewCaseDefaultSection,
    }),

  viewCaseSection: (
    workspaceId: string,
    idOrCode: string,
    caseSection: string,
  ) =>
    generatePath(ROUTES.Lawyer.ViewCaseSection, {
      workspace_id: workspaceId,
      [ROUTE_PARAM_NAMES.caseId]: idOrCode,
      [ROUTE_PARAM_NAMES.caseSection]: caseSection,
    }),

  updateCase: (workspaceId: string, idOrCode: string) =>
    generatePath(ROUTES.Lawyer.UpdateCase, {
      workspace_id: workspaceId,
      [ROUTE_PARAM_NAMES.caseId]: idOrCode,
    }),

  viewLegalLibrary: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewLegalLibrary, {
      workspace_id: workspaceId,
    }),

  // Clients
  viewContacts: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewContacts, { workspace_id: workspaceId }),

  viewContactsByTag: (workspaceId: string, tagId: string) =>
    generatePath(ROUTES.Lawyer.ViewContactsByTag, {
      workspace_id: workspaceId,
      tag_id: tagId,
    }),

  viewContactsArchived: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewContactsArchived, {
      workspace_id: workspaceId,
    }),

  // Calendar
  viewCalendar: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewCalendar, { workspace_id: workspaceId }),

  // Tasks
  viewTasks: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewTasks, { workspace_id: workspaceId }),

  viewTask: (workspaceId: string, spaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewTask, {
      workspace_id: workspaceId,
      space_id: spaceId,
    }),

  // Documents
  viewDocuments: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewDocuments, { workspace_id: workspaceId }),

  viewDocument: (workspaceId: string, module: string, folderId?: string) =>
    generatePath(ROUTES.Lawyer.ViewDocument, {
      workspace_id: workspaceId,
      module,
      folder_id: folderId,
    }),

  // Finances
  viewFinances: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewFinances, { workspace_id: workspaceId }),

  // Assistant
  viewAssistantChat: (workspaceId: string, assistantId: string) =>
    generatePath(ROUTES.Lawyer.ViewAssistantChat, {
      workspace_id: workspaceId,
      assistant_id: assistantId,
    }),

  // --- PUBLIC ROUTES ---

  viewPublicProfile: (userId: string) =>
    generatePath(ROUTES.Public.ViewPublicProfile, { user_id: userId }),

  // --- SETTINGS ROUTES ---

  viewSettings: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewSettings, { workspace_id: workspaceId }),

  viewSettingsProfile: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewSettingsProfile, {
      workspace_id: workspaceId,
    }),
  viewSettingsSecurity: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewSettingsSecurity, {
      workspace_id: workspaceId,
    }),
  viewSettingsPreferences: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewSettingsPreferences, {
      workspace_id: workspaceId,
    }),
  viewSettingsSuscription: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewSettingsSuscription, {
      workspace_id: workspaceId,
    }),
  viewSettingsMembers: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewSettingsMembers, {
      workspace_id: workspaceId,
    }),
  viewSettingsWorkspace: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewSettingsWorkspace, {
      workspace_id: workspaceId,
    }),
  viewSettingsWorkspaces: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewSettingsWorkspaces, {
      workspace_id: workspaceId,
    }),
  viewSettingsInvitations: (workspaceId: string) =>
    generatePath(ROUTES.Lawyer.ViewSettingsInvitations, {
      workspace_id: workspaceId,
    }),
};
