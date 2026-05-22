import { config } from 'dotenv';
import process from 'node:process';
config({ path: '.env', override: true });

/** General */
export const ENVIRONMENT = process.env.ENVIRONMENT ?? 'development';
export const NODE_ENV = process.env.NODE_ENV ?? 'development';
export const TIMEZONE = process.env.TIMEZONE ?? 'UTC';

/** Servidor */
export const PORT = Number(process.env.PORT);
export const APP_URL = process.env.APP_URL;
export const SOCKET_URL = process.env.SOCKET_URL;

/** Base de datos y Redis */
export const DATABASE_URL = process.env.DATABASE_URL ?? '';
export const REDIS_URL = process.env.REDIS_URL ?? '';

/** JWT */
export const JWT_SECRET = process.env.JWT_SECRET;

/** AWS  */
export const AWS_BUCKET_NAME = process.env.AWS_BUCKET_NAME ?? '';
export const AWS_BUCKET_REGION = process.env.AWS_BUCKET_REGION ?? '';
export const AWS_KEY_ACCESS = process.env.AWS_KEY_ACCESS ?? '';
export const AWS_KEY_ACCESS_SECRET = process.env.AWS_KEY_ACCESS_SECRET ?? '';

/** Email*/
export const EMAIL_ADMIN = process.env.EMAIL_ADMIN ?? '';
export const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD ?? '';
export const SMTP_HOST = process.env.SMTP_HOST ?? '';
export const SMTP_PORT = process.env.SMTP_PORT ?? '';

/** FRONTEND URL */
export const FRONTEND_URL = process.env.FRONTEND_URL ?? '';
export const FRONTEND_CLIENT_URL = process.env.FRONTEND_CLIENT_URL ?? '';

/** Office Word Add-in (HTTPS task pane) */
export const WORD_ADDIN_URL = process.env.WORD_ADDIN_URL ?? '';

/** Google */
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID ?? '';
export const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET ?? '';
export const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL ?? '';

/** Google Drive OAuth (separate redirect URI from login). */
export const GOOGLE_DRIVE_CLIENT_ID = process.env.GOOGLE_DRIVE_CLIENT_ID ?? '';
export const GOOGLE_DRIVE_CLIENT_SECRET = process.env.GOOGLE_DRIVE_CLIENT_SECRET ?? '';
export const GOOGLE_DRIVE_CALLBACK_URL = process.env.GOOGLE_DRIVE_CALLBACK_URL ?? '';

/**  Facebook */
export const FACEBOOK_CLIENT_ID = process.env.FACEBOOK_CLIENT_ID ?? '';
export const FACEBOOK_CLIENT_SECRET = process.env.FACEBOOK_CLIENT_SECRET ?? '';
export const FACEBOOK_CALLBACK_URL = process.env.FACEBOOK_CALLBACK_URL ?? '';

/** Microsoft (Entra ID / Microsoft account) */
export const MICROSOFT_CLIENT_ID = process.env.MICROSOFT_CLIENT_ID ?? '';
export const MICROSOFT_CLIENT_SECRET = process.env.MICROSOFT_CLIENT_SECRET ?? '';
export const MICROSOFT_CALLBACK_URL = process.env.MICROSOFT_CALLBACK_URL ?? '';
export const MICROSOFT_TENANT = process.env.MICROSOFT_TENANT ?? 'common';

/** Microsoft OneDrive OAuth (separate redirect URI from login). */
export const MICROSOFT_ONEDRIVE_CLIENT_ID = process.env.MICROSOFT_ONEDRIVE_CLIENT_ID ?? '';
export const MICROSOFT_ONEDRIVE_CLIENT_SECRET = process.env.MICROSOFT_ONEDRIVE_CLIENT_SECRET ?? '';
export const MICROSOFT_ONEDRIVE_CALLBACK_URL = process.env.MICROSOFT_ONEDRIVE_CALLBACK_URL ?? '';

/** ASSISTANT API URL */
export const ASSISTANT_API_URL = process.env.ASSISTANT_API_URL ?? '';
export const ASSISTANT_SYNC_TOKEN = process.env.ASSISTANT_SYNC_TOKEN ?? '';

/** CLIENT API URL */
export const CLIENT_API_URL = process.env.CLIENT_API_URL ?? '';

/** Groq */
export const GROQ_API_KEY = process.env.GROQ_API_KEY ?? '';

/** Stripe */
export const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY ?? '';
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? '';

/** MercadoPago */
export const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN ?? '';
export const MP_WEBHOOK_SECRET = process.env.MP_WEBHOOK_SECRET ?? '';
export const MP_WEBHOOK_URL = process.env.MP_WEBHOOK_URL ?? '';
