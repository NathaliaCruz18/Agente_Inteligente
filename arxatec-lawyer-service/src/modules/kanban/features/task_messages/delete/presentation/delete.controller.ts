import type { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { deleteMessageService } from './delete.service';

export async function deleteMessageController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const { message_id } = req.params;

  await deleteMessageService(message_id as string, user.id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_TASKS_MESSAGES.TASK_MESSAGE_DELETED_SUCCESSFULLY,
        req.path,
        null,
      ),
    );
}
