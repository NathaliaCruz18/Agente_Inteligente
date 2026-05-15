import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { refineWithAnswersPromptController } from './refine_with_answers.controller';

export const router = Router({
  mergeParams: true,
});

router.post(
  '/refine-with-answers',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  refineWithAnswersPromptController,
);
