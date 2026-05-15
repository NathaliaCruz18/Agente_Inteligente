import { Express, Router, Request } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import multer from 'multer';
import { HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { createController } from './create.controller';

export const router = Router({
  mergeParams: true,
});

const imageMimeTypes = ['image/jpeg', 'image/jpg', 'image/png'];
const fileFilter = (_: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) =>
  imageMimeTypes.includes(file.mimetype)
    ? cb(null, true)
    : cb(new AppError('ONLY_IMAGE_FILES_ALLOWED', HttpStatusCodes.BAD_REQUEST.code));

const upload = multer({ storage: multer.memoryStorage(), fileFilter });

router.post(
  '/',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  upload.single('avatar'),
  createController,
);
