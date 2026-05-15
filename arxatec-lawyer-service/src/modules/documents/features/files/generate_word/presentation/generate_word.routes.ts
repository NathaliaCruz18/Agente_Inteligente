import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { generateWordController } from './generate_word.controller';

const router = Router();

router.post(
  '/:workspace_id/files/generate/word',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  generateWordController,
);

export { router as generateWordRouter };
