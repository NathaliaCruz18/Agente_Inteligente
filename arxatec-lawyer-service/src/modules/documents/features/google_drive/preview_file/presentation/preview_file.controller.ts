import type { NextFunction, Request, Response } from 'express';
import type { Readable } from 'node:stream';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

import { PreviewFileQuerySchema, PreviewFileSchema } from '../domain/preview_file.schema';
import { getDrivePreviewUrlPayload, previewFileService } from './preview_file.service';

export async function previewDriveFileController(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await getAuthenticatedUser(req);
    const workspace = await getWorkspaceAccess(req);

    const { file_id } = PreviewFileSchema.parse(req.params);
    const previewQuery = PreviewFileQuerySchema.parse({
      google_account_id: req.query.google_account_id,
      as_url: req.query.as_url,
    });

    const asUrl = previewQuery.as_url === true;

    if (asUrl) {
      const payload = await getDrivePreviewUrlPayload(
        user.id,
        workspace.id,
        file_id,
        previewQuery.google_account_id,
      );

      res.status(HttpStatusCodes.OK.code).json(
        buildHttpResponse(
          HttpStatusCodes.OK.code,
          DOCUMENTS_FOLDERS_MESSAGES.GOOGLE_DRIVE_PREVIEW_URL_SUCCESS,
          req.path,
          {
            url: payload.url,
            mimeType: payload.mimeType,
          },
        ),
      );
      return;
    }

    const { stream, contentType, contentDisposition } = await previewFileService(
      user.id,
      workspace.id,
      file_id,
      previewQuery.google_account_id,
      'inline',
    );

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', contentDisposition);

    const body = stream.data as Readable;
    body.on('error', (err: Error) => {
      if (!res.headersSent) {
        next(err);
      } else {
        res.destroy(err);
      }
    });
    res.on('close', () => {
      body.destroy();
    });
    body.pipe(res);
  } catch (err) {
    next(err);
  }
}
