import { Router } from 'express';
import { authenticateTokenJwt } from '../../../../../../middlewares';
import { validateWorkspaceAccess } from '../../../../../../middlewares/validate_workspace_access';
import { searchController } from './search.controller';

export const router = Router({
  mergeParams: true,
});

router.post('/search', authenticateTokenJwt, validateWorkspaceAccess, searchController);
