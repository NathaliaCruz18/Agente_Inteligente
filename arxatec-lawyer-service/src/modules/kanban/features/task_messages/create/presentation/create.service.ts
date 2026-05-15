import { AppError } from '../../../../../../utils';
import { KANBAN_TASKS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { io } from '../../../../../../config/socket';
import { CreateTaskMessagePayload } from '../domain/create.type';
import { createTaskMessage, checkTaskExists } from '../data/create.repository';

export async function createMessageService(
  workspaceId: string,
  taskId: string,
  userId: string,
  payload: CreateTaskMessagePayload,
) {
  const exists = await checkTaskExists(taskId, workspaceId);
  if (!exists) {
    throw new AppError(KANBAN_TASKS_MESSAGES.TASK_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const message = await createTaskMessage({
    task_id: taskId,
    user_id: userId,
    content: payload.content,
    file_ids: payload.file_ids,
  });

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
    attachments: message.attachments.map((a) => ({
      id: a.file.id,
      name: a.file.name,
      mime_type: a.file.mime_type,
      size: a.file.size,
    })),
  };

  io.to(`task:${taskId}`).emit('TASK_NEW_MESSAGE', messageFormatted);

  return messageFormatted;
}
