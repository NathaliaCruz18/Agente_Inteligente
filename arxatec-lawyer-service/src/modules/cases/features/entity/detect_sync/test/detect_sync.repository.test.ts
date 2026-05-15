import prisma from '../../../../../../config/prisma_client';
import type { CaseEntity } from '../../../../../../types';
import { ENTITY_ROLES } from '../../../../../../types';
import type { CaseEntityDetectSyncRepositoryEntityInput } from '../domain/detect_sync.type';
import {
    getCaseWorkspaceId,
    listCaseEntities,
    upsertCaseEntitiesMerge,
    validateFileBelongsToCase,
} from '../data/detect_sync.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
        },
        files: {
            findFirst: jest.fn(),
        },
        case_entities: {
            findMany: jest.fn(),
        },
        $transaction: jest.fn(),
    },
}));

type WorkspaceResult = { workspace_id: string };
type IdResult = { id: string };

type CaseFindFirstMock = (args: unknown) => Promise<WorkspaceResult | null>;
type FileFindFirstMock = (args: unknown) => Promise<IdResult | null>;
type CaseEntitiesFindManyMock = (args: unknown) => Promise<CaseEntity[]>;

type ExistingEntityRow = {
    name: string;
    description: string;
    alias: string[];
    rol: string;
    reference_file_ids: string[];
    reference_pages: number[];
};

type UpsertMock = (args: unknown) => Promise<unknown>;

type TransactionClientMock = {
    case_entities: {
        findMany: jest.MockedFunction<(args: unknown) => Promise<ExistingEntityRow[]>>;
        upsert: jest.MockedFunction<UpsertMock>;
    };
};

type TransactionCallback = (tx: TransactionClientMock) => Promise<void>;
type TransactionMock = (callback: TransactionCallback) => Promise<void>;

const mockedCasesFindFirst = prisma.cases.findFirst as unknown as jest.MockedFunction<CaseFindFirstMock>;
const mockedFilesFindFirst = prisma.files.findFirst as unknown as jest.MockedFunction<FileFindFirstMock>;
const mockedCaseEntitiesFindMany = prisma.case_entities
    .findMany as unknown as jest.MockedFunction<CaseEntitiesFindManyMock>;
const mockedTransaction = prisma.$transaction as unknown as jest.MockedFunction<TransactionMock>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440101';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440102';

function buildEntity(): CaseEntity {
    return {
        id: '550e8400-e29b-41d4-a716-446655440001',
        case_id: CASE_ID,
        workspace_id: WORKSPACE_ID,
        name: 'Juan Pérez',
        description: 'Persona mencionada en el expediente.',
        alias: ['JP'],
        rol: ENTITY_ROLES[0],
        reference_file_ids: [FILE_ID_ONE],
        reference_pages: [3],
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        updated_at: new Date('2026-01-02T00:00:00.000Z'),
    };
}

function createTransactionMock(existing: ExistingEntityRow[] = []): TransactionClientMock {
    return {
        case_entities: {
            findMany: jest.fn().mockResolvedValue(existing),
            upsert: jest.fn().mockResolvedValue({}),
        },
    };
}

describe('detect_sync.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getCaseWorkspaceId', () => {
        it('retorna workspace_id cuando el caso existe', async () => {
            mockedCasesFindFirst.mockResolvedValue({ workspace_id: WORKSPACE_ID });

            const result = await getCaseWorkspaceId(CASE_ID);

            expect(mockedCasesFindFirst).toHaveBeenCalledWith({
                where: {
                    id: CASE_ID,
                },
                select: {
                    workspace_id: true,
                },
            });

            expect(result).toEqual({
                workspace_id: WORKSPACE_ID,
            });
        });

        it('retorna null cuando el caso no existe', async () => {
            mockedCasesFindFirst.mockResolvedValue(null);

            const result = await getCaseWorkspaceId(CASE_ID);

            expect(result).toBeNull();
        });
    });

    describe('validateFileBelongsToCase', () => {
        it('retorna true cuando el archivo pertenece al caso y workspace', async () => {
            mockedFilesFindFirst.mockResolvedValue({ id: FILE_ID_ONE });

            const result = await validateFileBelongsToCase(FILE_ID_ONE, CASE_ID, WORKSPACE_ID);

            expect(mockedFilesFindFirst).toHaveBeenCalledWith({
                where: {
                    id: FILE_ID_ONE,
                    cases_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                },
            });

            expect(result).toBe(true);
        });

        it('retorna false cuando el archivo no pertenece al caso', async () => {
            mockedFilesFindFirst.mockResolvedValue(null);

            const result = await validateFileBelongsToCase(FILE_ID_ONE, CASE_ID, WORKSPACE_ID);

            expect(result).toBe(false);
        });
    });

    describe('listCaseEntities', () => {
        it('lista entidades del caso con select mínimo', async () => {
            const entity = buildEntity();
            mockedCaseEntitiesFindMany.mockResolvedValue([entity]);

            const result = await listCaseEntities(CASE_ID, WORKSPACE_ID);

            expect(mockedCaseEntitiesFindMany).toHaveBeenCalledWith({
                where: {
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                orderBy: {
                    created_at: 'desc',
                },
                select: {
                    id: true,
                    case_id: true,
                    workspace_id: true,
                    name: true,
                    description: true,
                    alias: true,
                    rol: true,
                    reference_file_ids: true,
                    reference_pages: true,
                    created_at: true,
                    updated_at: true,
                },
            });

            expect(result).toEqual([entity]);
        });
    });

    describe('upsertCaseEntitiesMerge', () => {
        it('crea una entidad nueva normalizando nombre, alias y referencias', async () => {
            const tx = createTransactionMock();

            mockedTransaction.mockImplementation(async (callback) => {
                await callback(tx);
            });

            const incoming: CaseEntityDetectSyncRepositoryEntityInput[] = [
                {
                    name: '  Juan    Pérez  ',
                    description: 'Demandante principal',
                    alias: [' JP ', 'jp', 'Juan'],
                    rol: ENTITY_ROLES[0],
                    reference_file_ids: [FILE_ID_ONE, FILE_ID_ONE],
                    reference_pages: [3, 3],
                },
            ];

            await upsertCaseEntitiesMerge(CASE_ID, WORKSPACE_ID, incoming);

            expect(tx.case_entities.findMany).toHaveBeenCalledWith({
                where: {
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    name: true,
                    description: true,
                    alias: true,
                    rol: true,
                    reference_file_ids: true,
                    reference_pages: true,
                },
            });

            expect(tx.case_entities.upsert).toHaveBeenCalledWith({
                where: {
                    case_id_name: {
                        case_id: CASE_ID,
                        name: 'Juan Pérez',
                    },
                },
                create: {
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                    name: 'Juan Pérez',
                    description: 'Demandante principal',
                    alias: ['JP', 'Juan'],
                    rol: ENTITY_ROLES[0],
                    reference_file_ids: [FILE_ID_ONE],
                    reference_pages: [3],
                },
                update: {
                    description: 'Demandante principal',
                    alias: ['JP', 'Juan'],
                    rol: ENTITY_ROLES[0],
                    reference_file_ids: [FILE_ID_ONE],
                    reference_pages: [3],
                },
            });
        });

        it('fusiona con entidad existente conservando nombre original y agregando alias/referencias', async () => {
            const tx = createTransactionMock([
                {
                    name: 'Juan Pérez',
                    description: 'Descripción existente más larga',
                    alias: ['JP'],
                    rol: 'OTRO',
                    reference_file_ids: [FILE_ID_ONE],
                    reference_pages: [2],
                },
            ]);

            mockedTransaction.mockImplementation(async (callback) => {
                await callback(tx);
            });

            const incoming: CaseEntityDetectSyncRepositoryEntityInput[] = [
                {
                    name: ' juan   pérez ',
                    description: 'Nueva',
                    alias: ['Demandante', 'JP'],
                    rol: ENTITY_ROLES[0],
                    reference_file_ids: [FILE_ID_TWO],
                    reference_pages: [8],
                },
            ];

            await upsertCaseEntitiesMerge(CASE_ID, WORKSPACE_ID, incoming);

            expect(tx.case_entities.upsert).toHaveBeenCalledWith({
                where: {
                    case_id_name: {
                        case_id: CASE_ID,
                        name: 'Juan Pérez',
                    },
                },
                create: {
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                    name: 'Juan Pérez',
                    description: 'Descripción existente más larga',
                    alias: ['JP', 'Demandante'],
                    rol: ENTITY_ROLES[0],
                    reference_file_ids: [FILE_ID_ONE, FILE_ID_TWO],
                    reference_pages: [2, 8],
                },
                update: {
                    description: 'Descripción existente más larga',
                    alias: ['JP', 'Demandante'],
                    rol: ENTITY_ROLES[0],
                    reference_file_ids: [FILE_ID_ONE, FILE_ID_TWO],
                    reference_pages: [2, 8],
                },
            });
        });

        it('deduplica incoming por nombre normalizado antes del upsert', async () => {
            const tx = createTransactionMock();

            mockedTransaction.mockImplementation(async (callback) => {
                await callback(tx);
            });

            const incoming: CaseEntityDetectSyncRepositoryEntityInput[] = [
                {
                    name: 'Juan Pérez',
                    description: 'Corta',
                    alias: ['JP'],
                    rol: 'OTRO',
                    reference_file_ids: [FILE_ID_ONE],
                    reference_pages: [1],
                },
                {
                    name: ' juan   pérez ',
                    description: 'Descripción más completa del demandante',
                    alias: ['Demandante'],
                    rol: ENTITY_ROLES[0],
                    reference_file_ids: [FILE_ID_TWO],
                    reference_pages: [5],
                },
            ];

            await upsertCaseEntitiesMerge(CASE_ID, WORKSPACE_ID, incoming);

            expect(tx.case_entities.upsert).toHaveBeenCalledTimes(1);
            expect(tx.case_entities.upsert).toHaveBeenCalledWith({
                where: {
                    case_id_name: {
                        case_id: CASE_ID,
                        name: 'Juan Pérez',
                    },
                },
                create: {
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                    name: 'Juan Pérez',
                    description: 'Descripción más completa del demandante',
                    alias: ['JP', 'Demandante'],
                    rol: ENTITY_ROLES[0],
                    reference_file_ids: [FILE_ID_ONE, FILE_ID_TWO],
                    reference_pages: [1, 5],
                },
                update: {
                    description: 'Descripción más completa del demandante',
                    alias: ['JP', 'Demandante'],
                    rol: ENTITY_ROLES[0],
                    reference_file_ids: [FILE_ID_ONE, FILE_ID_TWO],
                    reference_pages: [1, 5],
                },
            });
        });

        it('ignora entidades entrantes con nombre vacío luego del trim', async () => {
            const tx = createTransactionMock();

            mockedTransaction.mockImplementation(async (callback) => {
                await callback(tx);
            });

            const incoming: CaseEntityDetectSyncRepositoryEntityInput[] = [
                {
                    name: '   ',
                    description: 'No debe insertarse',
                    alias: [],
                    rol: ENTITY_ROLES[0],
                    reference_file_ids: [],
                    reference_pages: [],
                },
            ];

            await upsertCaseEntitiesMerge(CASE_ID, WORKSPACE_ID, incoming);

            expect(tx.case_entities.upsert).not.toHaveBeenCalled();
        });
    });
});