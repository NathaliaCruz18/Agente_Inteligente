import type { Request, Response } from 'express';
import { FRONTEND_URL, logger } from '../../../../../../config';
import { callbackService, exchangeOneDriveAuthorizationCode } from './callback.service';
import { buildDocumentsOneDriveOAuthReturnUrl, verifyOneDriveOAuthState } from '../utils';

export async function callbackController(req: Request, res: Response): Promise<void> {
  const fallbackBase = FRONTEND_URL;

  const oauthError = req.query.error;
  if (typeof oauthError === 'string' && oauthError.length > 0) {
    const target = new URL(fallbackBase);
    target.searchParams.set('one_drive_error', oauthError);
    return res.redirect(302, target.toString());
  }

  const code = req.query.code;
  const state = req.query.state;
  if (typeof code !== 'string' || typeof state !== 'string') {
    const target = new URL(fallbackBase);
    target.searchParams.set('one_drive_error', 'missing_params');
    return res.redirect(302, target.toString());
  }

  let workspacePublicId: string | undefined;
  try {
    const payload = verifyOneDriveOAuthState(state);
    workspacePublicId = payload.workspacePublicId;

    const tokens = await exchangeOneDriveAuthorizationCode(code);
    await callbackService(payload.userId, payload.workspaceId, tokens);

    const target = new URL(buildDocumentsOneDriveOAuthReturnUrl(workspacePublicId));
    target.searchParams.set('one_drive', 'connected');
    return res.redirect(302, target.toString());
  } catch (error) {
    logger.error(error, 'OneDrive OAuth callback failed');
    const base = workspacePublicId
      ? buildDocumentsOneDriveOAuthReturnUrl(workspacePublicId)
      : fallbackBase;
    const target = new URL(base);
    target.searchParams.set('one_drive_error', 'callback_failed');
    return res.redirect(302, target.toString());
  }
}
