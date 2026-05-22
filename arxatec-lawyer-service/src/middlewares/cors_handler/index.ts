import cors from 'cors';
import { FRONTEND_URL, FRONTEND_CLIENT_URL, WORD_ADDIN_URL } from '../../config';

/** Orígenes del complemento Word (HTTPS) y Vite en desarrollo. */
const DEV_WORD_AND_VITE_ORIGINS = [
  'https://localhost:3000',
  'https://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

const allowedOrigins = [
  FRONTEND_URL,
  FRONTEND_CLIENT_URL,
  WORD_ADDIN_URL,
  ...DEV_WORD_AND_VITE_ORIGINS,
].filter((origin): origin is string => Boolean(origin));

export const corsOptions = {
  origin: allowedOrigins,
  credentials: true,
};

export const corsHandler = cors(corsOptions);
