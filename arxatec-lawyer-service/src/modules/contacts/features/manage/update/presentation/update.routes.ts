// @ts-ignore
import type { Express } from 'express';
import { Router, Request } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { updateController } from './update.controller';
import multer from 'multer';

export const router = Router({
  mergeParams: true,
});

const imageMimeTypes = ['image/jpeg', 'image/jpg', 'image/png'];
const fileFilter = (_: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) =>
  imageMimeTypes.includes(file.mimetype)
    ? cb(null, true)
    : cb(new Error('ONLY_IMAGE_FILES_ALLOWED'));

const upload = multer({ storage: multer.memoryStorage(), fileFilter });

router.put(
  '/:id',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  upload.single('avatar'),
  updateController,
);
