import type { Request, Response } from 'express';
import { HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import * as service from './get.service';

export async function getTimeLogsController(req: Request, res: Response) {
  await getWorkspaceAccess(req);
  const task_id = req.params.task_id as string;
  const result = await service.getTimeLogs(task_id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        'Registros de tiempo obtenidos correctamente.',
        req.path,
        result,
      ),
    );
}

export async function getActiveLogController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  await getWorkspaceAccess(req);
  const result = await service.getActiveLog(user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        'Registro de tiempo activo obtenido correctamente.',
        req.path,
        result,
      ),
    );
}
