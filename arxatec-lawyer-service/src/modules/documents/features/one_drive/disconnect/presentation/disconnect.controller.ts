import type { Request, Response } from 'express';
import {
  AppError,
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { DisconnectOneDriveQuerySchema } from '../domain/disconnect.schema';
import { disconnectOneDriveService } from './disconnect.service';

export async function disconnectOneDriveController(req: Request, res: Response): Promise<void> {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const query = DisconnectOneDriveQuerySchema.parse({
    microsoft_account_id: req.query.microsoft_account_id,
  });

  const deleted = await disconnectOneDriveService(user.id, workspace.id, query.microsoft_account_id);

  if (deleted === 0) {
    throw new AppError(
      query.microsoft_account_id
        ? DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_ACCOUNT_NOT_FOUND_ERROR
        : DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_NOT_CONNECTED_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );
  }

  res.status(HttpStatusCodes.OK.code).json(
    buildHttpResponse(
      HttpStatusCodes.OK.code,
      DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_DISCONNECT_SUCCESS,
      req.path,
      { deleted },
    ),
  );
}
