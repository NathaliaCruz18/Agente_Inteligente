import type { Request, Response } from 'express';
import { FRONTEND_URL, logger } from '../../../../../../config';
import { callbackService, exchangeGoogleDriveAuthorizationCode } from './callback.service';
import { buildDocumentsGoogleDriveOAuthReturnUrl, verifyGoogleDriveOAuthState } from '../utils';

export async function callbackController(req: Request, res: Response): Promise<void> {
  const fallbackBase = FRONTEND_URL;

  const oauthError = req.query.error;
  if (typeof oauthError === 'string' && oauthError.length > 0) {
    const target = new URL(fallbackBase);
    target.searchParams.set('google_drive_error', oauthError);
    return res.redirect(302, target.toString());
  }

  const code = req.query.code;
  const state = req.query.state;
  if (typeof code !== 'string' || typeof state !== 'string') {
    const target = new URL(fallbackBase);
    target.searchParams.set('google_drive_error', 'missing_params');
    return res.redirect(302, target.toString());
  }

  let workspacePublicId: string | undefined;
  try {
    const payload = verifyGoogleDriveOAuthState(state);
    workspacePublicId = payload.workspacePublicId;

    const tokens = await exchangeGoogleDriveAuthorizationCode(code);
    await callbackService(payload.userId, payload.workspaceId, tokens);

    const target = new URL(buildDocumentsGoogleDriveOAuthReturnUrl(workspacePublicId));
    target.searchParams.set('google_drive', 'connected');
    return res.redirect(302, target.toString());
  } catch (error) {
    logger.error(error, 'Google Drive OAuth callback failed');
    const base = workspacePublicId
      ? buildDocumentsGoogleDriveOAuthReturnUrl(workspacePublicId)
      : fallbackBase;
    const target = new URL(base);
    target.searchParams.set('google_drive_error', 'callback_failed');
    return res.redirect(302, target.toString());
  }
}
