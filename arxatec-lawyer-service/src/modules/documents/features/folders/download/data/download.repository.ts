import { getFileStream } from '../../../../../../infrastructure/aws';
import type { DownloadItem } from '../domain/download.types';
import prisma from '../../../../../../config/prisma_client';
import { ensureFileExtension } from '../utils';
import { FILE_TYPE } from '../../../../../../types';

interface FileToDownload {
  key: string;
  name: string;
  path: string; // Full path in the ZIP including folder structure
}

export async function getAllFilesToDownload(
  items: DownloadItem[],
  workspaceId: string,
): Promise<FileToDownload[]> {
  const filesToDownload: FileToDownload[] = [];

  for (const item of items) {
    if (item.type === FILE_TYPE.FILE) {
      const file = await prisma.files.findUnique({
        where: { id: item.id },
        select: {
          id: true,
          name: true,
          key: true,
          workspace_id: true,
          archived: true,
          mime_type: true,
        },
      });

      if (file && file.workspace_id === workspaceId) {
        const finalName = ensureFileExtension(file.name, file.mime_type);
        filesToDownload.push({
          key: file.key,
          name: finalName,
          path: finalName,
        });
      }
    } else if (item.type === FILE_TYPE.FOLDER) {
      const folder = await prisma.folders.findUnique({
        where: { id: item.id },
        select: {
          id: true,
          name: true,
          workspace_id: true,
          archived: true,
        },
      });

      if (folder && folder.workspace_id === workspaceId) {
        const folderFiles = await getFilesFromFolder(item.id, workspaceId, folder.name);
        filesToDownload.push(...folderFiles);
      }
    }
  }

  return filesToDownload;
}

// Recursively get all files from a folder and its subfolders
async function getFilesFromFolder(
  folderId: string,
  workspaceId: string,
  currentPath: string,
): Promise<FileToDownload[]> {
  const files: FileToDownload[] = [];

  // Get all files directly in this folder
  const directFiles = await prisma.files.findMany({
    where: {
      workspace_id: workspaceId,
      archived: false,
      file_folders: {
        some: {
          folder_id: folderId,
        },
      },
    },
    select: {
      id: true,
      name: true,
      key: true,
      mime_type: true,
    },
  });

  for (const file of directFiles) {
    const finalName = ensureFileExtension(file.name, file.mime_type);
    files.push({
      key: file.key,
      name: finalName,
      path: `${currentPath}/${finalName}`,
    });
  }

  // Get all subfolders
  const subfolders = await prisma.folders.findMany({
    where: {
      parent_id: folderId,
      workspace_id: workspaceId,
      archived: false,
    },
    select: {
      id: true,
      name: true,
    },
  });

  // Recursively get files from subfolders
  for (const subfolder of subfolders) {
    const subfolderPath = `${currentPath}/${subfolder.name}`;
    const subfolderFiles = await getFilesFromFolder(subfolder.id, workspaceId, subfolderPath);
    files.push(...subfolderFiles);
  }

  return files;
}

export async function getFileStreamFromS3(key: string) {
  return await getFileStream(key);
}

export async function getFileById(fileId: string) {
  return await prisma.files.findUnique({
    where: { id: fileId },
    select: {
      id: true,
      name: true,
      key: true,
      workspace_id: true,
      archived: true,
      mime_type: true,
    },
  });
}

export async function getFolderById(folderId: string) {
  return await prisma.folders.findUnique({
    where: { id: folderId },
    select: {
      id: true,
      name: true,
      workspace_id: true,
      archived: true,
    },
  });
}
