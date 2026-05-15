import { AppError } from '../../../../../utils';
import { HttpStatusCodes, NOTIFICATION_MESSAGES } from '../../../../../constants';
import { deleteNotificationById, validateNotificationOwner } from '../data/delete.repository';

export async function deleteService(notificationId: string, userId: string) {
  const isOwner = await validateNotificationOwner(notificationId, userId);
  if (!isOwner)
    throw new AppError(
      NOTIFICATION_MESSAGES.NOTIFICATION_NOT_FOUND,
      HttpStatusCodes.NOT_FOUND.code,
    );

  const result = await deleteNotificationById(notificationId, userId);

  if (result.count === 0)
    throw new AppError(
      NOTIFICATION_MESSAGES.NOTIFICATION_DELETED_FAILED,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
}
