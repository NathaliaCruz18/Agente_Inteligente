import { FILE_TYPE } from '../../../../../../types';

import { getArchivedService } from '../presentation/get_archived.service';
import {
  findArchivedFiles,
  findArchivedFolders,
  findChildFolders,
  findFileByFolderId,
  findFilesByIds,
  findFolderById,
} from '../data/get_archived.repository';

jest.mock('../data/get_archived.repository', () => ({
  findArchivedFiles: jest.fn(),
  findArchivedFolders: jest.fn(),
  findChildFolders: jest.fn(),
  findFileByFolderId: jest.fn(),
  findFilesByIds: jest.fn(),
  findFolderById: jest.fn(),
}));

const mockedFindArchivedFiles = jest.mocked(findArchivedFiles);
const mockedFindArchivedFolders = jest.mocked(findArchivedFolders);
const mockedFindChildFolders = jest.mocked(findChildFolders);
const mockedFindFileByFolderId = jest.mocked(findFileByFolderId);
const mockedFindFilesByIds = jest.mocked(findFilesByIds);
const mockedFindFolderById = jest.mocked(findFolderById);

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const FOLDER_ID = '660e8400-e29b-41d4-a716-446655440002';
const FILE_ID = '770e8400-e29b-41d4-a716-446655440002';

type ArchivedFolder = NonNullable<Awaited<ReturnType<typeof findFolderById>>>;
type ArchivedFile = Awaited<ReturnType<typeof findArchivedFiles>>[number];
type FileFolderRow = Awaited<ReturnType<typeof findFileByFolderId>>[number];

const archivedFolder = {
  id: FOLDER_ID,
  workspace_id: WORKSPACE_ID,
  archived: true,
  name: 'Carpeta archivada',
  parent_id: null,
} as ArchivedFolder;

const archivedFile = {
  id: FILE_ID,
  workspace_id: WORKSPACE_ID,
  archived: true,
  name: 'Contrato.pdf',
  mime_type: 'application/pdf',
} as ArchivedFile;

describe('getArchivedService', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockedFindArchivedFolders.mockResolvedValue([]);
    mockedFindArchivedFiles.mockResolvedValue([]);
    mockedFindChildFolders.mockResolvedValue([]);
    mockedFindFileByFolderId.mockResolvedValue([]);
    mockedFindFilesByIds.mockResolvedValue([]);
    mockedFindFolderById.mockResolvedValue(archivedFolder);
  });

  it('retorna carpetas y archivos archivados de la raíz de papelera', async () => {
    mockedFindArchivedFolders.mockResolvedValue([archivedFolder]);
    mockedFindArchivedFiles.mockResolvedValue([archivedFile]);

    const result = await getArchivedService(WORKSPACE_ID, null, 'contrato', undefined, ['application/pdf']);

    expect(mockedFindArchivedFolders).toHaveBeenCalledTimes(1);
    expect(mockedFindArchivedFolders).toHaveBeenCalledWith(WORKSPACE_ID, 'contrato');

    expect(mockedFindArchivedFiles).toHaveBeenCalledTimes(1);
    expect(mockedFindArchivedFiles).toHaveBeenCalledWith(WORKSPACE_ID, 'contrato', ['application/pdf']);

    expect(mockedFindFolderById).not.toHaveBeenCalled();

    expect(result).toEqual({
      folder: null,
      folders: [archivedFolder],
      files: [archivedFile],
    });
  });

  it('retorna archivos dentro de una carpeta archivada sin duplicarlos en raíz', async () => {
    const fileFolderRow = {
      file_id: FILE_ID,
    } as FileFolderRow;

    mockedFindChildFolders.mockResolvedValue([]);
    mockedFindFileByFolderId.mockResolvedValue([fileFolderRow]);
    mockedFindFilesByIds.mockResolvedValue([archivedFile]);

    const result = await getArchivedService(WORKSPACE_ID, FOLDER_ID, undefined, undefined, ['application/pdf']);

    expect(mockedFindFolderById).toHaveBeenCalledTimes(1);
    expect(mockedFindFolderById).toHaveBeenCalledWith(FOLDER_ID, WORKSPACE_ID);

    expect(mockedFindChildFolders).toHaveBeenCalledTimes(1);
    expect(mockedFindChildFolders).toHaveBeenCalledWith(FOLDER_ID, WORKSPACE_ID, undefined);

    expect(mockedFindFileByFolderId).toHaveBeenCalledTimes(1);
    expect(mockedFindFileByFolderId).toHaveBeenCalledWith(FOLDER_ID);

    expect(mockedFindFilesByIds).toHaveBeenCalledTimes(1);
    expect(mockedFindFilesByIds).toHaveBeenCalledWith([FILE_ID], undefined, ['application/pdf'], WORKSPACE_ID);

    expect(mockedFindArchivedFiles).not.toHaveBeenCalled();

    expect(result).toEqual({
      folder: archivedFolder,
      folders: [],
      files: [archivedFile],
    });
  });

  it('respeta el filtro type=file en raíz de papelera', async () => {
    mockedFindArchivedFiles.mockResolvedValue([archivedFile]);

    const result = await getArchivedService(WORKSPACE_ID, null, undefined, FILE_TYPE.FILE);

    expect(mockedFindArchivedFolders).not.toHaveBeenCalled();
    expect(mockedFindArchivedFiles).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      folder: null,
      folders: [],
      files: [archivedFile],
    });
  });
});
