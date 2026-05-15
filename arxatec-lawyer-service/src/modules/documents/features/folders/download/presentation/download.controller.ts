import type { Request, Response } from 'express';
import { DownloadSchema } from '../domain/download.schema';
import { downloadService } from './download.service';
import { getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

export async function downloadController(req: Request, res: Response) {
  await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const request = DownloadSchema.parse(req.body);
  await downloadService(request, res, workspace.id);
}
