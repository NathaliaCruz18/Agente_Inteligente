import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { updatePassword } from '../data/confirm.repository';
import { ConfirmRequest, ConfirmResponse } from '../domain/confirm.payload';
import bcrypt from 'bcrypt';
import { removeTemporaryCode } from '../../verify_code/data/verify_code.repository';

export async function confirmService(data: ConfirmRequest): Promise<ConfirmResponse> {
  const normalizedEmail = data.email.trim().toLowerCase();
  const hashed = await bcrypt.hash(data.password, 10);

  const updated = await updatePassword(normalizedEmail, hashed);
  if (!updated) {
    throw new AppError(AUTH_MESSAGES.USER_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }

  await removeTemporaryCode(normalizedEmail);

  return { message: AUTH_MESSAGES.PASSWORD_RESET_SUCCESSFULLY };
}
