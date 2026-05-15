import { workspace_role } from '../../../generated/client';
import { WorkspaceRole } from '../../../types';

export function mapWorkspaceRoleToPrisma(role: WorkspaceRole): workspace_role {
  return role as workspace_role;
}
