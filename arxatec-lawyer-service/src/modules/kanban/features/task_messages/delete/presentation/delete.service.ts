import { AppError } from '../../../../../../utils';
import { KANBAN_TASKS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { deleteTaskMessage, getMessageOwner } from '../data/delete.repository';
import { io } from '../../../../../../config/socket';

export async function deleteMessageService(messageId: string, userId: string) {
  const message = await getMessageOwner(messageId);

  if (!message) {
    throw new AppError(KANBAN_TASKS_MESSAGES.TASK_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  if (message.user_id !== userId) {
    throw new AppError(
      KANBAN_TASKS_MESSAGES.TASK_MESSAGE_DELETE_FORBIDDEN_ERROR,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  await deleteTaskMessage(messageId, userId);

  io.to(`task:${message.task_id}`).emit('TASK_DELETE_MESSAGE', { messageId });

  return true;
}
