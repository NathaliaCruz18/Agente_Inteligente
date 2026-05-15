import morgan from 'morgan';
import { logger } from '../../config';
import { customMorganFormat } from '../../utils';

export const morganLogger = morgan(customMorganFormat, {
  stream: {
    write: (message: string) => {
      logger.http(message.trim());
    },
  },
  skip: () => false, // No omitir ninguna petición
});
