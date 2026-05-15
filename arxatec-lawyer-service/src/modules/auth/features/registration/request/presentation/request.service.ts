import {
  RequestRequest,
  RequestResponse,
  TemporaryRequestUser,
} from '../domain/request.payload';
import { AppError, sendEmail } from '../../../../../../utils';
import { HttpStatusCodes, AUTH_MESSAGES } from '../../../../../../constants';
import { generateVerificationCode } from '../../../../../../infrastructure';
import { createTemporaryUser } from '../data/request.repository';
import { getUserByEmail } from '../../../../shared';
import path from 'path';
import ejs from 'ejs';
import bcrypt from 'bcrypt';
import process from 'node:process';

export async function requestService(data: RequestRequest): Promise<RequestResponse> {
  const normalizedEmail = data.email.trim().toLowerCase();
  const existingUser = await getUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new AppError(AUTH_MESSAGES.EMAIL_ALREADY_IN_USE_ERROR, HttpStatusCodes.BAD_REQUEST.code);
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const temporaryUser: TemporaryRequestUser = {
    first_name: data.first_name,
    last_name: data.last_name,
    email: normalizedEmail,
    password: hashedPassword,
  };

  const code = generateVerificationCode();

  const temporaryUserCreated = await createTemporaryUser(temporaryUser, code);

  if (!temporaryUserCreated) {
    throw new AppError(
      AUTH_MESSAGES.CODE_ALREADY_SENT_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  await sendVerificationCode(normalizedEmail, code);

  return { message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY };
}

async function sendVerificationCode(email: string, code: string): Promise<void> {
  const filePath = path.join(process.cwd(), 'public', 'templates', 'verification_code.ejs');
  const subject = 'Verifica tu cuenta de Arxatec';
  const text = `Tu código de verificación es: ${code}`;
  const html = await ejs.renderFile(filePath, { code });

  await sendEmail(email, subject, text, html);
}