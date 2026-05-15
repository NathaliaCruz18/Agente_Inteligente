import type { Response } from 'express';
import archiver from 'archiver';
import type { DownloadRequest } from '../domain/download.types';
import {
  getAllFilesToDownload,
  getFileStreamFromS3,
  getFileById,
  getFolderById,
} from '../data/download.repository';
import { AppError } from '../../../../../../utils';
import { DOCUMENTS_FOLDERS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { FILE_TYPE } from '../../../../../../types';

export async function downloadService(request: DownloadRequest, res: Response, workspaceId: string) {
  const { items } = request;

  // Validate all items exist, workspace has permissions, and items are not archived
  for (const item of items) {
    if (item.type === FILE_TYPE.FILE) {
      const file = await getFileById(item.id);
      if (!file)
        throw new AppError(
          `${DOCUMENTS_FOLDERS_MESSAGES.FOLDER_DOWNLOAD_FILE_ID_NOT_FOUND_ERROR} ${item.id}`,
          HttpStatusCodes.NOT_FOUND.code,
        );
    } else if (item.type === FILE_TYPE.FOLDER) {
      const folder = await getFolderById(item.id);
      if (!folder)
        throw new AppError(
          `${DOCUMENTS_FOLDERS_MESSAGES.FOLDER_DOWNLOAD_FOLDER_ID_NOT_FOUND_ERROR} ${item.id}`,
          HttpStatusCodes.NOT_FOUND.code,
        );
    }
  }

  // Get all files to download (resolving folders to individual files)
  const filesToDownload = await getAllFilesToDownload(items, workspaceId);

  if (filesToDownload.length === 0)
    throw new AppError(
      DOCUMENTS_FOLDERS_MESSAGES.FOLDER_DOWNLOAD_FILES_ID_NOT_FOUND_ERROR,
      HttpStatusCodes.NOT_FOUND.code,
    );

  // Set response headers for ZIP download
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="documents-${Date.now()}.zip"`);

  // Create archiver instance
  const archive = archiver('zip', {
    zlib: { level: 9 }, // Maximum compression
  });

  // Handle archiver errors
  archive.on('error', (err: Error) => {
    throw new AppError(
      `${DOCUMENTS_FOLDERS_MESSAGES.FOLDER_DOWNLOAD_ERROR_CREATING_ZIP}: ${err.message}`,
      HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
    );
  });

  // Pipe the archive to the response
  archive.pipe(res);

  // Add each file to the archive with its full path structure
  for (const file of filesToDownload) {
    try {
      const fileStream = await getFileStreamFromS3(file.key);
      // Use 'path' instead of 'name' to maintain folder structure in ZIP
      archive.append(fileStream, { name: file.path });
    } catch {
      // Continue with other files even if one fails
    }
  }

  // Finalize the archive (no more files will be added)
  await archive.finalize();
}
