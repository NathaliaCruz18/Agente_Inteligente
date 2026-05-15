import type { Request, Response } from 'express';
import {
  GOOGLE_DRIVE_CLIENT_ID,
  GOOGLE_DRIVE_CLIENT_SECRET,
  GOOGLE_DRIVE_CALLBACK_URL,
} from '../../../../../../config';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { AuthenticatedRequest } from '../../../../../../types';
import { AppError, buildHttpResponse, getUser } from '../../../../../../utils';
import { buildGoogleDriveAuthorizeUrl, signGoogleDriveOAuthState } from '../utils';

export function connectController(req: Request, res: Response): void {
  if (!GOOGLE_DRIVE_CLIENT_ID || !GOOGLE_DRIVE_CLIENT_SECRET || !GOOGLE_DRIVE_CALLBACK_URL) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_OAUTH_NOT_CONFIGURED_ERROR,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  }

  const user = getUser(req);
  const workspace = (req as unknown as AuthenticatedRequest).workspace;
  if (!workspace?.id) {
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_WORKSPACE_REQUIRED_ERROR,
      HttpStatusCodes.BAD_REQUEST.code,
    );
  }

  const workspacePublicId = req.params.workspace_id as string;
  const state = signGoogleDriveOAuthState(user.id, workspace.id, workspacePublicId);
  const url = buildGoogleDriveAuthorizeUrl(state);

  const asJson = String(req.query.as_json ?? '');
  if (asJson === '1' || asJson === 'true') {
    res.status(HttpStatusCodes.OK.code).json(
      buildHttpResponse(HttpStatusCodes.OK.code, 'URL de autorización generada', req.path, {
        url,
      }),
    );
    return;
  }

  res.redirect(url);
}
