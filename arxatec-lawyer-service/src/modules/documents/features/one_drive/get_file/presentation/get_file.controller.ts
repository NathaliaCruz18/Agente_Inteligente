import type { Request, Response } from 'express';
import {
  buildHttpResponse,
  getAuthenticatedUser,
  getWorkspaceAccess,
} from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { GetFileQuerySchema, GetFileSchema } from '../domain/get_file.schema';
import { getFileService } from './get_file.service';

export async function getFileController(req: Request, res: Response) {
  const user = await getAuthenticatedUser(req);
  const workspace = await getWorkspaceAccess(req);

  const { file_id } = GetFileSchema.parse(req.params);
  const { microsoft_account_id } = GetFileQuerySchema.parse(req.query);

  const metadata = await getFileService(user.id, workspace.id, file_id, microsoft_account_id);

  return res
    .status(HttpStatusCodes.OK.code)
    .json(
      buildHttpResponse(
        HttpStatusCodes.OK.code,
        DOCUMENTS_FOLDERS_MESSAGES.ONE_DRIVE_FILE_METADATA_SUCCESS,
        req.path,
        metadata,
      ),
    );
}
