import { AppError } from '../../../../../utils';
import { HttpStatusCodes, NOTIFICATION_MESSAGES } from '../../../../../constants';
import { io } from '../../../../../config/socket';
import { CreateRequest } from '../domain/create.payload';
import { createNotification, validateReceiversExist } from '../data/create.repository';

export async function createService(request: CreateRequest) {
  // Validate that the receiver exists
  const existingReceivers = await validateReceiversExist([request.receiverId as string]);
  if (existingReceivers.length === 0)
    throw new AppError(
      NOTIFICATION_MESSAGES.NOTIFICATION_RECEIVER_NOT_FOUND,
      HttpStatusCodes.BAD_REQUEST.code,
    );

  const created = await createNotification(request);

  io.to(`user:${created.receiver_id}`).emit('NOTIFICATION_RECEIVED', {
    id: created.id,
    title: created.title,
    description: created.description,
    type: created.type,
    created_at: created.created_at,
    receiver_id: created.receiver_id,
    sender_id: created.sender_id ?? null,
    url: created.url ?? null,
  });

  return {
    id: created.id,
    title: created.title,
    description: created.description,
    type: created.type,
    created_at: created.created_at,
    receiver_id: created.receiver_id,
    sender_id: created.sender_id ?? null,
    url: created.url ?? null,
  };
}
