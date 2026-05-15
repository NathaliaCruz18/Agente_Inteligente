import { Request, Response, NextFunction } from 'express';
import { HttpStatusCodes, REGISTER_ERROR_HANDLER_MESSAGES } from '../../constants';
import { multerErrorHandler } from '../multer_error_handler';
import { buildHttpResponse, handleServerError } from '../../utils';
import type { Application } from 'express';

export const registerErrorHandler = (app: Application) => {
  app.use(multerErrorHandler);

  // Error handling middleware - next parameter required by Express signature
  // eslint-disable-next-line no-unused-vars
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    return handleServerError(res, req, err);
  });

  app.use((req: Request, res: Response) => {
    return res
      .status(HttpStatusCodes.NOT_FOUND.code)
      .json(
        buildHttpResponse(
          HttpStatusCodes.NOT_FOUND.code,
          REGISTER_ERROR_HANDLER_MESSAGES.NOT_FOUND_ERROR,
          req.path,
        ),
      );
  });
};
