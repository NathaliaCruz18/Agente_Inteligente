import prisma from '../../../../../../config/prisma_client';

import { findArchivedFiles } from '../data/get_archived.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
  __esModule: true,
  default: {
    files: {
      findMany: jest.fn(),
    },
  },
}));

type FindArchivedFilesResult = Awaited<ReturnType<typeof findArchivedFiles>>;
type FindManyMock = (args: unknown) => Promise<FindArchivedFilesResult>;

const mockedFindMany = prisma.files.findMany as unknown as jest.MockedFunction<FindManyMock>;

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';

describe('get_archived.repository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('findArchivedFiles', () => {
    it('lista en raíz archivos archivados que no pertenecen a carpetas archivadas', async () => {
      mockedFindMany.mockResolvedValue([]);

      const result = await findArchivedFiles(WORKSPACE_ID);

      expect(result).toEqual([]);
      expect(mockedFindMany).toHaveBeenCalledTimes(1);
      expect(mockedFindMany).toHaveBeenCalledWith({
        where: {
          workspace_id: WORKSPACE_ID,
          archived: true,
          NOT: {
            file_folders: {
              some: {
                folder: {
                  archived: true,
                },
              },
            },
          },
          name: undefined,
          mime_type: undefined,
        },
        orderBy: {
          name: 'asc',
        },
      });
    });

    it('mantiene búsqueda y filtros mime al listar archivos archivados de raíz', async () => {
      const mimeTypes = ['application/pdf'];

      mockedFindMany.mockResolvedValue([]);

      await findArchivedFiles(WORKSPACE_ID, 'contrato', mimeTypes);

      expect(mockedFindMany).toHaveBeenCalledWith({
        where: {
          workspace_id: WORKSPACE_ID,
          archived: true,
          NOT: {
            file_folders: {
              some: {
                folder: {
                  archived: true,
                },
              },
            },
          },
          name: {
            contains: 'contrato',
            mode: 'insensitive',
          },
          mime_type: {
            in: mimeTypes,
          },
        },
        orderBy: {
          name: 'asc',
        },
      });
    });
  });
});
