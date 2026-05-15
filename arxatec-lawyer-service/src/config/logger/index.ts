import pino from 'pino';
import { NODE_ENV } from '../../types';
import { NODE_ENV as NODE_ENV_ENV } from '../env';

const isProduction = NODE_ENV_ENV === NODE_ENV.PRODUCTION;

export const logger = pino({
  level: isProduction ? 'info' : 'http',
  customLevels: {
    http: 25,
  },
  useOnlyCustomLevels: false,
  serializers: {
    err: pino.stdSerializers.err,
    error: pino.stdSerializers.err,
  },
  transport: !isProduction
    ? {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'HH:MM:ss',
        ignore: 'pid,hostname',
      },
    }
    : undefined,
});