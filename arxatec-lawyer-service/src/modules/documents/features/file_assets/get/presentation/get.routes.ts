import { Router } from 'express';
import { authenticateTokenJwt, validateWorkspaceAccess } from '../../../../../../middlewares';
import { getFileAssetController } from './get.controller';

export const router = Router({ mergeParams: true });

router.get('/:asset_id/url', authenticateTokenJwt, validateWorkspaceAccess, getFileAssetController);
