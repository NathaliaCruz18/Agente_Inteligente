import { WorkspaceRole } from '../../../../../../types';

export type CreateInvitationData = {
    workspaceId: string;
    email: string;
    role: WorkspaceRole;
    invitedBy: string;
    expiresAt: Date;
};