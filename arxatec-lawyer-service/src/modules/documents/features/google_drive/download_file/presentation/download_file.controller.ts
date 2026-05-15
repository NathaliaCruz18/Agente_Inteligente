import type { NextFunction, Request, Response } from 'express';
import type { Readable } from 'node:stream';
import { getAuthenticatedUser, getWorkspaceAccess } from '../../../../../../utils';
import { DownloadFileQuerySchema, DownloadFileSchema } from '../domain/download_file.schema';
import { downloadFileService } from './download_file.service';

export async function downloadFileController(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await getAuthenticatedUser(req);
    const workspace = await getWorkspaceAccess(req);

    const { file_id } = DownloadFileSchema.parse(req.params);
    const { google_account_id } = DownloadFileQuerySchema.parse(req.query);

    const { stream, contentType, contentDisposition } = await downloadFileService(
      user.id,
      workspace.id,
      file_id,
      google_account_id,
      'attachment',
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
