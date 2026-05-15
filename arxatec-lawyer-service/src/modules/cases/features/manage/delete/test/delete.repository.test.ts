import prisma from '../../../../../../config/prisma_client';

import {
    deleteCaseRecordsAndDocumentTree,
    findCase,
    findFileAssetsForCaseDeletion,
    findFilesForCaseDeletion,
} from '../data/delete.repository';

type MockFn<Args extends unknown[] = [unknown], Result = unknown> = jest.Mock<
    Promise<Result>,
    Args
>;

type MockTx = {
    document_blocks: {
        deleteMany: MockFn;
    };
    file_assets: {
        deleteMany: MockFn;
    };
    files: {
        deleteMany: MockFn;
    };
    folders: {
        findMany: MockFn;
        delete: MockFn;
    };
    cases: {
        delete: MockFn;
    };
    workspaces: {
        findUnique: MockFn;
        update: MockFn;
    };
};

type MockPrisma = {
    cases: {
        findFirst: MockFn;
    };
    files: {
        findMany: MockFn;
    };
    file_assets: {
        findMany: MockFn;
    };
    $transaction: jest.Mock<Promise<void>, [(tx: MockTx) => Promise<void>]>;
};

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
        },
        files: {
            findMany: jest.fn(),
        },
        file_assets: {
            findMany: jest.fn(),
        },
        $transaction: jest.fn(),
    },
}));

const mockedPrisma = prisma as unknown as MockPrisma;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';

function createMockTx(): MockTx {
    return {
        document_blocks: {
            deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
        },
        file_assets: {
            deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
        },
        files: {
            deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
        },
        folders: {
            findMany: jest.fn().mockResolvedValue([]),
            delete: jest.fn().mockResolvedValue({ id: 'folder-id' }),
        },
        cases: {
            delete: jest.fn().mockResolvedValue({ id: CASE_ID }),
        },
        workspaces: {
            findUnique: jest.fn().mockResolvedValue({ storage_used: BigInt(500) }),
            update: jest.fn().mockResolvedValue({ id: WORKSPACE_ID }),
        },
    };
}

describe('delete.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('findCase', () => {
        it('busca el caso por id y workspace_id con select mínimo', async () => {
            const row = {
                id: CASE_ID,
                status: 'in_progress',
                created_by_user_id: '550e8400-e29b-41d4-a716-446655440003',
            };

            mockedPrisma.cases.findFirst.mockResolvedValue(row);

            const result = await findCase(CASE_ID, WORKSPACE_ID);

            expect(mockedPrisma.cases.findFirst).toHaveBeenCalledWith({
                where: {
                    id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    status: true,
                    created_by_user_id: true,
                },
            });
            expect(result).toEqual(row);
        });
    });

    describe('findFilesForCaseDeletion', () => {
        it('trae los archivos principales del caso para eliminación', async () => {
            const rows = [
                {
                    id: '550e8400-e29b-41d4-a716-446655440011',
                    key: 'cases/main-file.pdf',
                    size: 100,
                },
            ];

            mockedPrisma.files.findMany.mockResolvedValue(rows);

            const result = await findFilesForCaseDeletion(CASE_ID, WORKSPACE_ID);

            expect(mockedPrisma.files.findMany).toHaveBeenCalledWith({
                where: {
                    cases_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    key: true,
                    size: true,
                },
            });
            expect(result).toEqual(rows);
        });
    });

    describe('findFileAssetsForCaseDeletion', () => {
        it('retorna arreglo vacío sin consultar Prisma cuando no hay fileIds', async () => {
            const result = await findFileAssetsForCaseDeletion([], WORKSPACE_ID);

            expect(result).toEqual([]);
            expect(mockedPrisma.file_assets.findMany).not.toHaveBeenCalled();
        });

        it('trae los assets derivados de los archivos del caso', async () => {
            const fileIds = [
                '550e8400-e29b-41d4-a716-446655440011',
                '550e8400-e29b-41d4-a716-446655440012',
            ];

            const rows = [
                {
                    id: '550e8400-e29b-41d4-a716-446655440021',
                    file_id: fileIds[0],
                    key: 'cases/assets/page-1.png',
                    size: 25,
                },
            ];

            mockedPrisma.file_assets.findMany.mockResolvedValue(rows);

            const result = await findFileAssetsForCaseDeletion(fileIds, WORKSPACE_ID);

            expect(mockedPrisma.file_assets.findMany).toHaveBeenCalledWith({
                where: {
                    file_id: { in: fileIds },
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    file_id: true,
                    key: true,
                    size: true,
                },
            });
            expect(result).toEqual(rows);
        });
    });

    describe('deleteCaseRecordsAndDocumentTree', () => {
        it('borra bloques, assets, files, folders por profundidad, caso y descuenta storage_used', async () => {
            const tx = createMockTx();

            const fileIds = [
                '550e8400-e29b-41d4-a716-446655440011',
                '550e8400-e29b-41d4-a716-446655440012',
            ];

            tx.folders.findMany.mockResolvedValue([
                {
                    id: '550e8400-e29b-41d4-a716-446655440101',
                    parent_id: null,
                },
                {
                    id: '550e8400-e29b-41d4-a716-446655440103',
                    parent_id: '550e8400-e29b-41d4-a716-446655440102',
                },
                {
                    id: '550e8400-e29b-41d4-a716-446655440102',
                    parent_id: '550e8400-e29b-41d4-a716-446655440101',
                },
            ]);

            mockedPrisma.$transaction.mockImplementation(async (callback) => callback(tx));

            await deleteCaseRecordsAndDocumentTree(CASE_ID, WORKSPACE_ID, fileIds, BigInt(175));

            expect(tx.document_blocks.deleteMany).toHaveBeenCalledWith({
                where: {
                    file_id: { in: fileIds },
                },
            });

            expect(tx.file_assets.deleteMany).toHaveBeenCalledWith({
                where: {
                    file_id: { in: fileIds },
                    workspace_id: WORKSPACE_ID,
                },
            });

            expect(tx.files.deleteMany).toHaveBeenCalledWith({
                where: {
                    id: { in: fileIds },
                    cases_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
            });

            expect(tx.folders.findMany).toHaveBeenCalledWith({
                where: {
                    cases_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    parent_id: true,
                },
            });

            expect(tx.folders.delete).toHaveBeenNthCalledWith(1, {
                where: { id: '550e8400-e29b-41d4-a716-446655440103' },
            });
            expect(tx.folders.delete).toHaveBeenNthCalledWith(2, {
                where: { id: '550e8400-e29b-41d4-a716-446655440102' },
            });
            expect(tx.folders.delete).toHaveBeenNthCalledWith(3, {
                where: { id: '550e8400-e29b-41d4-a716-446655440101' },
            });

            expect(tx.cases.delete).toHaveBeenCalledWith({
                where: { id: CASE_ID },
                select: { id: true },
            });

            expect(tx.workspaces.findUnique).toHaveBeenCalledWith({
                where: { id: WORKSPACE_ID },
                select: { storage_used: true },
            });

            expect(tx.workspaces.update).toHaveBeenCalledWith({
                where: { id: WORKSPACE_ID },
                data: {
                    storage_used: BigInt(325),
                },
                select: { id: true },
            });
        });

        it('no ejecuta borrado de files/assets ni storage cuando no hay archivos ni storage por liberar', async () => {
            const tx = createMockTx();

            mockedPrisma.$transaction.mockImplementation(async (callback) => callback(tx));

            await deleteCaseRecordsAndDocumentTree(CASE_ID, WORKSPACE_ID, [], BigInt(0));

            expect(tx.document_blocks.deleteMany).not.toHaveBeenCalled();
            expect(tx.file_assets.deleteMany).not.toHaveBeenCalled();
            expect(tx.files.deleteMany).not.toHaveBeenCalled();
            expect(tx.workspaces.findUnique).not.toHaveBeenCalled();
            expect(tx.workspaces.update).not.toHaveBeenCalled();

            expect(tx.cases.delete).toHaveBeenCalledWith({
                where: { id: CASE_ID },
                select: { id: true },
            });
        });

        it('evita que storage_used quede negativo', async () => {
            const tx = createMockTx();

            tx.workspaces.findUnique.mockResolvedValue({
                storage_used: BigInt(50),
            });

            mockedPrisma.$transaction.mockImplementation(async (callback) => callback(tx));

            await deleteCaseRecordsAndDocumentTree(
                CASE_ID,
                WORKSPACE_ID,
                ['550e8400-e29b-41d4-a716-446655440011'],
                BigInt(175),
            );

            expect(tx.workspaces.update).toHaveBeenCalledWith({
                where: { id: WORKSPACE_ID },
                data: {
                    storage_used: BigInt(0),
                },
                select: { id: true },
            });
        });
    });
});