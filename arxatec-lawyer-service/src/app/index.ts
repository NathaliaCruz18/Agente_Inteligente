import express from 'express';
import {
  catchAsyncErrors,
  corsHandler,
  morganLogger,
  registerErrorHandler,
  setupProcessErrorHandlers,
} from '../middlewares';
import { mountSwagger } from '../docs';
import routes from '../routes';
import passport from '../config/passport';
import cookieParser from 'cookie-parser';

export const createApp = () => {
  const app = express();

  // Middlewares
  app.use(cookieParser());
  app.use(morganLogger);
  app.use(corsHandler);
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(passport.initialize());
  mountSwagger(app);
  app.get('/ping', (_, res) => res.send('pong'));

  // API Routes
  app.use(routes);

  // Error handlers
  registerErrorHandler(app);
  catchAsyncErrors(app);
  setupProcessErrorHandlers();

  return app;
};
