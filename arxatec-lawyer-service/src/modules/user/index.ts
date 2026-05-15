import { Router } from 'express';
import {
  getProfileRouter,
  updateProfileRouter,
  verifyLicenseProfileRouter,
  onboardingUpdateProfileRouter,
  getPublicProfileRouter,
  getAllProfileRouter,
  changePasswordRouter,
  markDemoSeenRouter,
} from './features/profile';
import { getListBrowseRouter } from './features/browse';
import {
  getPreferencesRouter,
  getThemeRouter,
  updatePreferencesRouter,
} from './features/preferences';

export const userRouter = Router();

// Profile
userRouter.use('/users', getProfileRouter);
userRouter.use('/users', getAllProfileRouter);
userRouter.use('/users', getPublicProfileRouter);

userRouter.use('/users', updateProfileRouter);
userRouter.use('/users', verifyLicenseProfileRouter);
userRouter.use('/users', onboardingUpdateProfileRouter);
userRouter.use('/users', changePasswordRouter);
userRouter.use('/users', markDemoSeenRouter);

// Preferences
userRouter.use('/users/preferences', getPreferencesRouter);
userRouter.use('/users/preferences', getThemeRouter);
userRouter.use('/users/preferences', updatePreferencesRouter);

// Browse
userRouter.use('/users/browse', getListBrowseRouter);
