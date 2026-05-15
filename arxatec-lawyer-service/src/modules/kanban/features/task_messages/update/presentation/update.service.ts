import { AppError } from '../../../../../../utils';
import { KANBAN_TASKS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { updateTaskMessage } from '../data/update.repository';
import { getMessageOwner } from '../../delete/data/delete.repository';
import { io } from '../../../../../../config/socket';

export async function updateMessageService(messageId: string, userId: string, content: string) {
  const existing = await getMessageOwner(messageId);

  if (!existing) {
    throw new AppError(KANBAN_TASKS_MESSAGES.TASK_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  if (existing.user_id !== userId) {
    throw new AppError(
      'No tienes permiso para editar este mensaje',
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  const message = await updateTaskMessage(messageId, userId, content);

  const messageFormatted = {
    id: message.id,
    content: message.content,
    created_at: message.created_at,
    user_id: message.user_id,
    task_id: message.task_id,
    sent_by: message.user_id,
    sent_name: `${message.sender.user.first_name} ${message.sender.user.last_name}`,
    sender: {
      first_name: message.sender.user.first_name,
      last_name: message.sender.user.last_name,
      profile_image: message.sender.user.profile_image,
    },
  };

  io.to(`task:${message.task_id}`).emit('TASK_UPDATE_MESSAGE', messageFormatted);

  return messageFormatted;
}
