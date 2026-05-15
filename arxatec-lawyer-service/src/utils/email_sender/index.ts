import { Attachment } from 'nodemailer/lib/mailer';
import { EMAIL_ADMIN } from '../../config';
import { EMAIL_SENDER_MESSAGES } from '../../constants';
import transporter from '../../config/email';
import fs from 'fs';
import path from 'path';
import process from 'node:process';

function tryResolveAsset(fileName: string): string | null {
  const assetPath = path.join(process.cwd(), 'public', 'assets', fileName);
  return fs.existsSync(assetPath) ? assetPath : null;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'object' && error !== null) {
    const errorObj = error as Record<string, unknown>;
    return (errorObj.response as string) || (errorObj.message as string) || String(error);
  }

  return String(error);
}

function createLogoAttachment(): Attachment[] {
  const logoPath = tryResolveAsset('logo.png');

  if (!logoPath) {
    return [];
  }

  return [
    {
      filename: 'logo.png',
      path: logoPath,
      cid: 'logo',
    },
  ];
}

export async function sendEmail(
  to: string,
  subject: string,
  text: string,
  html?: string,
  attachments?: Attachment[],
): Promise<void> {
  const logoAttachment = createLogoAttachment();
  const allAttachments = [...logoAttachment, ...(attachments || [])];

  try {
    await transporter.sendMail({
      from: EMAIL_ADMIN,
      to,
      subject,
      text,
      html,
      attachments: allAttachments,
    });
  } catch (error) {
    const errorMessage = getErrorMessage(error);
    throw new Error(EMAIL_SENDER_MESSAGES.EMAIL_SEND_ERROR_ERROR + ' ' + errorMessage);
  }
}
