import { toUserTimezoneISO } from '../../../../../../utils/date';
import { AppError } from '../../../../../../utils';
import { KANBAN_TASKS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getTaskMessages, findTimezoneByUserId } from '../data/get.repository';
import { checkTaskExists } from '../../create/data/create.repository';
import { GetTaskMessagesResponse } from '../domain/get.type';

export async function getTaskMessagesService(
  workspaceId: string,
  taskId: string,
  userId: string,
): Promise<GetTaskMessagesResponse[]> {
  const [exists, prefs] = await Promise.all([
    checkTaskExists(taskId, workspaceId),
    findTimezoneByUserId(userId),
  ]);

  if (!exists) {
    throw new AppError(KANBAN_TASKS_MESSAGES.TASK_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const messages = await getTaskMessages(taskId);
  const tz = prefs?.timezone ?? undefined;

  return messages.map((msg) => ({
    ...msg,
    created_at: toUserTimezoneISO(new Date(msg.created_at), tz),
  }));
}
