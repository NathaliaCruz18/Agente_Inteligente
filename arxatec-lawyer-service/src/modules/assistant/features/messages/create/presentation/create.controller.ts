import type { Express, Request, Response } from 'express';
import { CreateSchema } from '../domain/create.schema';
import { createService } from './create.service';
import { getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import type { AuthenticatedRequest } from '../../../../../../types';

export async function createController(
  req: Request,
  res: Response,
): Promise<void> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);
  const payload = CreateSchema.parse(req.body);
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  const plan = (req as AuthenticatedRequest).plan;

  await createService(
    payload,
    user.id,
    workspace.id,
    res,
    files,
    plan,
    req.path,
  );
}