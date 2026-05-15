import { Request, Response } from 'express';
import { CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';
import { getAuthenticatedUser, getWorkspaceAccess } from '../../../../../../utils';

export async function createController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const payload = CreateSchema.parse(req.body);
  await createService(payload, user.id, workspace.id, res);
}
