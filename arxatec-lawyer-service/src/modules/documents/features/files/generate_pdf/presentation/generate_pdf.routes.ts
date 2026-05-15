import { Router } from 'express';
import { generatePdfController } from './generate_pdf.controller';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';

const router = Router();

router.post(
  '/:workspace_id/files/generate/pdf',
  authenticateTokenJwt,
  validateWorkspaceAccess,
  generatePdfController,
);

export { router };
