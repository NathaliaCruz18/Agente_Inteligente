import { Router } from 'express';
import {
  createWorkspaceRouter,
  deleteWorkspaceRouter,
  getWorkspaceRouter,
  getListWorkspaceRouter,
  updateWorkspaceRouter,
  getWithPlanWorkspaceRouter,
} from './features/workspace';
import { getListMembersRouter, updateRoleRouter, removeRouter } from './features/members';
import {
  getMyInvitationsRouter,
  inviteRouter,
  getInvitationsRouter,
  acceptInvitationRouter,
  cancelInvitationRouter,
} from './features/invitations';
import { checkoutRouter } from './features/billing';

export const workspacesRouter = Router();

// Workspace
workspacesRouter.use('/workspaces', createWorkspaceRouter);
workspacesRouter.use('/workspaces', getListWorkspaceRouter);
workspacesRouter.use('/workspaces/:workspace_id', deleteWorkspaceRouter);
workspacesRouter.use('/workspaces/:workspace_id', getWorkspaceRouter);
workspacesRouter.use('/workspaces/:workspace_id', updateWorkspaceRouter);
workspacesRouter.use('/workspaces/:workspace_id/plan', getWithPlanWorkspaceRouter);

// Members
workspacesRouter.use('/workspaces/:workspace_id/members', getListMembersRouter);
workspacesRouter.use('/workspaces/:workspace_id/members', updateRoleRouter);
workspacesRouter.use('/workspaces/:workspace_id/members', removeRouter);

// Invitations
workspacesRouter.use('/workspaces/:workspace_id/invitations', inviteRouter);
workspacesRouter.use('/workspaces/:workspace_id/invitations', getMyInvitationsRouter);
workspacesRouter.use('/workspaces/:workspace_id/invitations', getInvitationsRouter);
workspacesRouter.use('/workspaces/:workspace_id/invitations', acceptInvitationRouter);
workspacesRouter.use('/workspaces/:workspace_id/invitations', cancelInvitationRouter);

// Billing
workspacesRouter.use('/workspaces/:workspace_id/billing', checkoutRouter);
