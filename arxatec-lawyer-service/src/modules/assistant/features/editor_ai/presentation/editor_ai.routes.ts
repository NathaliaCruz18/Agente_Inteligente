import { Router } from 'express';
import {
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
} from '../../../../../middlewares';
import { editorAiController } from './editor_ai.controller';

export const editorAiRouter = Router({
  mergeParams: true,
});

editorAiRouter.post(
  '/',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  attachWorkspacePlanContext,
  editorAiController,
);
