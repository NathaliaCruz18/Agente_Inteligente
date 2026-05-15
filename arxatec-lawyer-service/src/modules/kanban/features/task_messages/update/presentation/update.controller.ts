import type { Request, Response } from 'express';
import { HttpStatusCodes, KANBAN_TASKS_MESSAGES } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { updateMessageService } from './update.service';

export async function updateMessageController(req: Request, res: Response): Promise<Response> {
  const user = await getAuthenticatedUser(req);
  const { message_id } = req.params;
  const { content } = req.body;

  const message = await updateMessageService(message_id as string, user.id, content);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        KANBAN_TASKS_MESSAGES.TASK_MESSAGE_UPDATED_SUCCESSFULLY,
        req.path,
        message,
      ),
    );
}
