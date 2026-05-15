import bcrypt from 'bcrypt';
import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, USER_MESSAGES } from '../../../../../../constants';
import { ChangePasswordRequest } from '../domain/change_password.types';
import { getUserPassword, updateUserPassword } from '../data/change_password.repository';

export async function changePasswordService(
  userId: string,
  request: ChangePasswordRequest,
): Promise<void> {
  const currentPasswordHash = await getUserPassword(userId);

  if (!currentPasswordHash) {
    throw new AppError(USER_MESSAGES.USER_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  const isPasswordCorrect = await bcrypt.compare(request.current_password, currentPasswordHash);

  if (!isPasswordCorrect) {
    throw new AppError(
      USER_MESSAGES.CURRENT_PASSWORD_INCORRECT_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const newPasswordHash = await bcrypt.hash(request.new_password, 10);

  await updateUserPassword(userId, newPasswordHash);
}
