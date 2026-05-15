import { Router } from 'express';
import {
  createFolderRouter,
  getListFolderRouter,
  changeNameFolderRouter,
  archiveFolderRouter,
  restoreFolderRouter,
  downloadFolderRouter,
  getArchivedRouter,
  deleteFolderRouter,
  getFolderRouter,
} from './features/folders';
import {
  uploadFileRouter,
  copyFilesRouter,
  getFileRouter,
  getFileUrlRouter,
  changeNameFileRouter,
  moveFileRouter,
  archiveFileRouter,
  restoreFileRouter,
  deleteFileRouter,
  generatePdfRouter,
  generateWordRouter,
} from './features/files';
import { quotaRouter } from './features/storage';
import { createFileAssistantRouter } from './features/assistant';
import {
  createDocumentBlockRouter,
  getDocumentBlocksRouter,
  updateDocumentBlockRouter,
  deleteDocumentBlockRouter,
  initialCreateDocumentRouter,
} from './features/document_blocks';
import { getTranscriptionRouter } from './features/files_transcription';
import {
  getFileVersionsRouter,
  getFileAssetRouter,
  deleteFileAssetRouter,
  uploadFileAssetRouter,
} from './features/file_assets';
import {
  googleDriveCallbackRouter,
  googleDriveConnectRouter,
  googleDriveDisconnectRouter,
  googleDriveDownloadFileRouter,
  googleDriveGetFileRouter,
  googleDriveGetListRouter,
  googleDriveImportToWorkspaceRouter,
  googleDriveListFilesRouter,
  googleDrivePreviewFileRouter,
} from './features/google_drive';
import {
  oneDriveCallbackRouter,
  oneDriveConnectRouter,
  oneDriveDisconnectRouter,
  oneDriveDownloadFileRouter,
  oneDriveGetFileRouter,
  oneDriveGetListRouter,
  oneDriveImportToWorkspaceRouter,
  oneDriveListFilesRouter,
  oneDrivePreviewFileRouter,
} from './features/one_drive';

import { getListLegalDocumentsRouter, getLegalDocumentsRouter } from './features/legal_documents';

export const documentsRouter = Router();

// Google Drive (por usuario y workspace; callback OAuth sin workspace en URL — va en state JWT)
documentsRouter.use('/google/drive/callback', googleDriveCallbackRouter);
documentsRouter.use('/:workspace_id/google/drive/connect', googleDriveConnectRouter);
documentsRouter.use('/:workspace_id/google/drive/disconnect', googleDriveDisconnectRouter);
documentsRouter.use('/:workspace_id/google/drive/accounts', googleDriveGetListRouter);
documentsRouter.use('/:workspace_id/google/drive', googleDriveListFilesRouter);
documentsRouter.use('/:workspace_id/google/drive', googleDriveImportToWorkspaceRouter);
documentsRouter.use('/:workspace_id/google/drive', googleDrivePreviewFileRouter);
documentsRouter.use('/:workspace_id/google/drive', googleDriveDownloadFileRouter);
documentsRouter.use('/:workspace_id/google/drive', googleDriveGetFileRouter);

// OneDrive (por usuario y workspace; callback OAuth sin workspace en URL — va en state JWT)
documentsRouter.use('/microsoft/drive/callback', oneDriveCallbackRouter);
documentsRouter.use('/:workspace_id/microsoft/drive/connect', oneDriveConnectRouter);
documentsRouter.use('/:workspace_id/microsoft/drive/disconnect', oneDriveDisconnectRouter);
documentsRouter.use('/:workspace_id/microsoft/drive/accounts', oneDriveGetListRouter);
documentsRouter.use('/:workspace_id/microsoft/drive', oneDriveListFilesRouter);
documentsRouter.use('/:workspace_id/microsoft/drive', oneDriveImportToWorkspaceRouter);
documentsRouter.use('/:workspace_id/microsoft/drive', oneDrivePreviewFileRouter);
documentsRouter.use('/:workspace_id/microsoft/drive', oneDriveDownloadFileRouter);
documentsRouter.use('/:workspace_id/microsoft/drive', oneDriveGetFileRouter);

// Folders
documentsRouter.use('/:workspace_id/folders', createFolderRouter);
documentsRouter.use('/:workspace_id/folders', getListFolderRouter);
documentsRouter.use('/:workspace_id/folders', changeNameFolderRouter);
documentsRouter.use('/:workspace_id/folders', archiveFolderRouter);
documentsRouter.use('/:workspace_id/folders', restoreFolderRouter);
documentsRouter.use('/:workspace_id/folders', downloadFolderRouter);
documentsRouter.use('/:workspace_id/folders', getArchivedRouter);
documentsRouter.use('/:workspace_id/folders', deleteFolderRouter);
documentsRouter.use('/:workspace_id/folders', getFolderRouter);

// Files
documentsRouter.use('/:workspace_id/files', uploadFileRouter);
documentsRouter.use('/:workspace_id/files', copyFilesRouter);
documentsRouter.use('/:workspace_id/files', getTranscriptionRouter);
documentsRouter.use('/:workspace_id/files', getFileRouter);
documentsRouter.use('/:workspace_id/files', getFileUrlRouter);
documentsRouter.use('/:workspace_id/files', changeNameFileRouter);
documentsRouter.use('/:workspace_id/files', moveFileRouter);
documentsRouter.use('/:workspace_id/files', archiveFileRouter);
documentsRouter.use('/:workspace_id/files', restoreFileRouter);
documentsRouter.use('/:workspace_id/files', deleteFileRouter);
documentsRouter.use('/', generatePdfRouter);
documentsRouter.use('/', generateWordRouter);

// File assets
documentsRouter.use('/:workspace_id/files/versions', getFileVersionsRouter);
documentsRouter.use('/:workspace_id/files/versions', uploadFileAssetRouter);
documentsRouter.use('/:workspace_id/files/versions', getFileAssetRouter);
documentsRouter.use('/:workspace_id/files/versions', deleteFileAssetRouter);

// Storage
documentsRouter.use('/:workspace_id/storage/quota', quotaRouter);

// Assistant
documentsRouter.use('/files/assistant', createFileAssistantRouter);

// Legal Documents
documentsRouter.use('/:workspace_id/legal-documents', getListLegalDocumentsRouter);
documentsRouter.use('/:workspace_id/legal-documents', getLegalDocumentsRouter);

// Document blocks
documentsRouter.use('/:workspace_id/documents', initialCreateDocumentRouter);
documentsRouter.use('/:workspace_id/documents', createDocumentBlockRouter);
documentsRouter.use('/:workspace_id/documents', getDocumentBlocksRouter);
documentsRouter.use('/:workspace_id/documents', updateDocumentBlockRouter);
documentsRouter.use('/:workspace_id/documents', deleteDocumentBlockRouter);
