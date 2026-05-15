import { generateVerificationCode } from '../../../../../../infrastructure';
import { AppError, sendEmail } from '../../../../../../utils';
import { RequestRequest, RequestResponse } from '../domain/request.payload';
import { createTemporaryCode } from '../data/request.repository';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getUserByEmail } from '../../../../shared';
import path from 'path';
import ejs from 'ejs';
import process from 'node:process';

export async function requestService(data: RequestRequest): Promise<RequestResponse> {
  const user = await getUserByEmail(data.email);
  if (!user) throw new AppError(AUTH_MESSAGES.USER_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);

  const code = generateVerificationCode();
  await createTemporaryCode(user.email, code);
  await sendRecoveryCode(user.email, code);

  return { message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY };
}

async function sendRecoveryCode(email: string, code: string) {
  const filePath = path.join(process.cwd(), 'public', 'templates', 'recovery_code.ejs');
  const subject = 'Recuperación de cuenta - Arxatec';
  const text = `Tu código de verificación es: ${code}`;
  const html = await ejs.renderFile(filePath, { code });

  await sendEmail(email, subject, text, html);
}
