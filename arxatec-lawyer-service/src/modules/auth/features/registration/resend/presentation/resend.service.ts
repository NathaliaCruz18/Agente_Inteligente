import { generateVerificationCode } from '../../../../../../infrastructure';
import { getTemporaryUser, createTemporaryCode } from '../data/resend.repository';
import { AppError, sendEmail } from '../../../../../../utils';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { ResendRequest, ResendResponse } from '../domain/resend.payload';
import path from 'path';
import ejs from 'ejs';
import process from 'node:process';

interface TemporaryUserPayload {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export async function resendService(data: ResendRequest): Promise<ResendResponse> {
  const normalizedEmail = data.email.trim().toLowerCase();

  const userPayloadRaw = await getTemporaryUser(normalizedEmail);
  if (!userPayloadRaw) {
    throw new AppError(AUTH_MESSAGES.USER_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code);
  }
  
  let parsedUser: TemporaryUserPayload | null = null;
  try {
    parsedUser = JSON.parse(userPayloadRaw) as TemporaryUserPayload;
  } catch {
    throw new AppError(AUTH_MESSAGES.CODE_DATA_INVALID_ERROR, HttpStatusCodes.BAD_REQUEST.code);
  }
  if (!parsedUser?.email || parsedUser.email.trim().toLowerCase() !== normalizedEmail) {
    throw new AppError(AUTH_MESSAGES.CODE_DATA_INVALID_ERROR, HttpStatusCodes.BAD_REQUEST.code);
  }

  const newCode = generateVerificationCode();
  await createTemporaryCode(normalizedEmail, newCode);

  await sendVerificationCode(normalizedEmail, newCode);
  return { message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY };
}

async function sendVerificationCode(email: string, code: string): Promise<void> {
  const filePath = path.join(process.cwd(), 'public', 'templates', 'verification_code.ejs');
  const subject = 'Verificación de cuenta - Arxatec';
  const text = `Tu código de verificación es: ${code}`;
  const html = await ejs.renderFile(filePath, { code });

  await sendEmail(email, subject, text, html);
}