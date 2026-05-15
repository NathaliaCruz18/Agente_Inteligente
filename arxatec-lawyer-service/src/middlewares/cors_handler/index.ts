import cors from 'cors';
import { FRONTEND_URL, FRONTEND_CLIENT_URL } from '../../config';

export const corsOptions = {
  origin: [FRONTEND_URL, FRONTEND_CLIENT_URL],
  credentials: true,
};

export const corsHandler = cors(corsOptions);
