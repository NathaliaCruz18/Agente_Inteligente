import { Router } from 'express';
import { emailLoginRouter } from './features/email_login';
import {
  redirectGoogleLoginRouter,
  callbackGoogleLoginRouter,
  meGoogleLoginRouter,
} from './features/google_login';
import {
  redirectMicrosoftLoginRouter,
  callbackMicrosoftLoginRouter,
  meMicrosoftLoginRouter,
} from './features/microsoft_login';
import {
  requestRegistrationRouter,
  verifyCodeRegistrationRouter,
  resendRegistrationRouter,
} from './features/registration';
import {
  confirmPasswordResetRouter,
  requestPasswordResetRouter,
  verifyCodePasswordResetRouter,
} from './features/password_reset';

export const authRouter = Router();

// Registration
authRouter.use('/auth/register', requestRegistrationRouter);
authRouter.use('/auth/register', verifyCodeRegistrationRouter);
authRouter.use('/auth/register', resendRegistrationRouter);

// Login
authRouter.use('/auth/login', emailLoginRouter);

// Login with Google
authRouter.use('/auth/login/google', redirectGoogleLoginRouter);
authRouter.use('/auth/login/google', callbackGoogleLoginRouter);
authRouter.use('/auth/login/google', meGoogleLoginRouter);

// Login with Microsoft
authRouter.use('/auth/login/microsoft', redirectMicrosoftLoginRouter);
authRouter.use('/auth/login/microsoft', callbackMicrosoftLoginRouter);
authRouter.use('/auth/login/microsoft', meMicrosoftLoginRouter);

// Password Reset
authRouter.use('/auth/password-reset', requestPasswordResetRouter);
authRouter.use('/auth/password-reset', verifyCodePasswordResetRouter);
authRouter.use('/auth/password-reset', confirmPasswordResetRouter);
