export const WORKSPACE_ROLES = {
  OWNER: "owner",
  ADMIN: "admin",
  MEMBER: "member",
} as const;

export const INVITATION_STATUS = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  EXPIRED: "expired",
} as const;

export const InvitationStatusLabel = {
  [INVITATION_STATUS.PENDING]: "Pendiente",
  [INVITATION_STATUS.ACCEPTED]: "Aceptada",
  [INVITATION_STATUS.REJECTED]: "Rechazada",
  [INVITATION_STATUS.EXPIRED]: "Expirada",
} as const;

export type WorkspaceRole =
  (typeof WORKSPACE_ROLES)[keyof typeof WORKSPACE_ROLES];

export type InvitationStatus =
  (typeof INVITATION_STATUS)[keyof typeof INVITATION_STATUS];

export const WorkspaceRolesLabel = {
  [WORKSPACE_ROLES.OWNER]: "Dueño",
  [WORKSPACE_ROLES.ADMIN]: "Administrador",
  [WORKSPACE_ROLES.MEMBER]: "Miembro",
} as const;

export interface WorkspaceResume {
  created_at: string;
  id: string;
  name: string;
  avatar: string | null;
  updated_at: string;
  role: WorkspaceRole;
  members: number;
}

export interface Workspace {
  id: string;
  name: string;
  avatar: string | null;
  created_at: string;
  updated_at: string;
  rol?: WorkspaceRole;
  planId?: string;
}

export interface WorkspaceState {
  id: string;
  name: string;
  avatar: string | null;
  rol?: WorkspaceRole;
  planId?: string;
}

export interface Guest {
  created_at: string;
  email: string;
  expires_at: string;
  id: string;
  role: WorkspaceRole;
  status: InvitationStatus;
  updated_at: string;
  workspace_id: string;
  inviter: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    profile_image: string | null;
  };
}

export interface Invitation {
  id: string;
  workspace: {
    id: string;
    public_id: string;
    name: string;
    avatar: string | null;
  };
  role: WorkspaceRole;
  status: InvitationStatus;
  expires_at: string;
  created_at: string;
  inviter: {
    first_name: string;
    last_name: string;
    email: string;
    profile_image: string | null;
  };
}
