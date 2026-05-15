import type { Request, Response } from 'express';
import { HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import * as service from './create.service';

export async function startTimerController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  await getWorkspaceAccess(req);
  const task_id = req.params.task_id as string;

  const result = await service.startTimer(task_id, user.id);

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        'Cronómetro iniciado correctamente.',
        req.path,
        result,
      ),
    );
}

export async function stopTimerController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  await getWorkspaceAccess(req);
  const task_id = req.params.task_id as string;
  const { description } = req.body;

  const result = await service.stopTimer(task_id, user.id, description);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        'Cronómetro detenido correctamente.',
        req.path,
        result,
      ),
    );
}

export async function createManualLogController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  await getWorkspaceAccess(req);
  const task_id = req.params.task_id as string;
  const { time_string, start_time, end_time, duration, description } = req.body;

  const result = await service.createManualEntry({
    task_id,
    user_id: user.id,
    time_string,
    start_time: start_time ? new Date(start_time) : new Date(),
    end_time: end_time ? new Date(end_time) : undefined,
    duration,
    description,
  });

  return res
    .status(HttpStatusCodes.CREATED.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.CREATED.code,
        'Registro de tiempo creado correctamente.',
        req.path,
        result,
      ),
    );
}
