import prisma from '../../../../../../config/prisma_client';
import type { CaseEntity } from '../../../../../../types';
import { ENTITY_ROLES } from '../../../../../../types';
import {
    countCaseEntities,
    findCaseEntities,
    getFileNamesByIds,
    validateCaseBelongsToWorkspace,
} from '../data/get_list.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
        },
        case_entities: {
            count: jest.fn(),
            findMany: jest.fn(),
        },
        files: {
            findMany: jest.fn(),
        },
    },
}));

type IdOnlyRow = { id: string };
type FileNameRow = { id: string; name: string };

const mockedCasesFindFirst = prisma.cases.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<IdOnlyRow | null>
>;

const mockedCaseEntitiesCount = prisma.case_entities.count as unknown as jest.MockedFunction<
    (args: unknown) => Promise<number>
>;

const mockedCaseEntitiesFindMany = prisma.case_entities.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<CaseEntity[]>
>;

const mockedFilesFindMany = prisma.files.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<FileNameRow[]>
>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const ENTITY_ID = '550e8400-e29b-41d4-a716-446655440001';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440101';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440102';

function buildEntity(): CaseEntity {
    return {
        id: ENTITY_ID,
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

describe('get_list.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('validateCaseBelongsToWorkspace', () => {
        it('retorna true cuando el caso pertenece al workspace', async () => {
            mockedCasesFindFirst.mockResolvedValue({ id: CASE_ID });

            const result = await validateCaseBelongsToWorkspace(CASE_ID, WORKSPACE_ID);

            expect(mockedCasesFindFirst).toHaveBeenCalledWith({
                where: {
                    id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                },
            });
            expect(result).toBe(true);
        });

        it('retorna false cuando el caso no existe en el workspace', async () => {
            mockedCasesFindFirst.mockResolvedValue(null);

            const result = await validateCaseBelongsToWorkspace(CASE_ID, WORKSPACE_ID);

            expect(result).toBe(false);
        });
    });

    describe('countCaseEntities', () => {
        it('cuenta entidades sin filtros de búsqueda', async () => {
            mockedCaseEntitiesCount.mockResolvedValue(2);

            const result = await countCaseEntities(CASE_ID, WORKSPACE_ID, {});

            expect(mockedCaseEntitiesCount).toHaveBeenCalledWith({
                where: {
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
            });
            expect(result).toBe(2);
        });

        it('cuenta entidades aplicando search trim e insensitive', async () => {
            mockedCaseEntitiesCount.mockResolvedValue(1);

            const result = await countCaseEntities(CASE_ID, WORKSPACE_ID, {
                search: ' Juan ',
            });

            expect(mockedCaseEntitiesCount).toHaveBeenCalledWith({
                where: {
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                    OR: [
                        { name: { contains: 'Juan', mode: 'insensitive' } },
                        { description: { contains: 'Juan', mode: 'insensitive' } },
                        { rol: { contains: 'Juan', mode: 'insensitive' } },
                        { alias: { has: 'Juan' } },
                    ],
                },
            });
            expect(result).toBe(1);
        });
    });

    describe('findCaseEntities', () => {
        it('busca entidades con paginación, orden y select mínimo', async () => {
            const entity = buildEntity();

            mockedCaseEntitiesFindMany.mockResolvedValue([entity]);

            const result = await findCaseEntities(CASE_ID, WORKSPACE_ID, 10, 5, {});

            expect(mockedCaseEntitiesFindMany).toHaveBeenCalledWith({
                where: {
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                orderBy: {
                    created_at: 'desc',
                },
                skip: 10,
                take: 5,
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

        it('busca entidades aplicando filtro search', async () => {
            mockedCaseEntitiesFindMany.mockResolvedValue([]);

            const result = await findCaseEntities(CASE_ID, WORKSPACE_ID, 0, 10, {
                search: 'Fiscal',
            });

            expect(mockedCaseEntitiesFindMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: {
                        case_id: CASE_ID,
                        workspace_id: WORKSPACE_ID,
                        OR: [
                            { name: { contains: 'Fiscal', mode: 'insensitive' } },
                            { description: { contains: 'Fiscal', mode: 'insensitive' } },
                            { rol: { contains: 'Fiscal', mode: 'insensitive' } },
                            { alias: { has: 'Fiscal' } },
                        ],
                    },
                }),
            );

            expect(result).toEqual([]);
        });
    });

    describe('getFileNamesByIds', () => {
        it('retorna Map vacío y no consulta Prisma cuando no recibe ids', async () => {
            const result = await getFileNamesByIds([]);

            expect(mockedFilesFindMany).not.toHaveBeenCalled();
            expect(result).toEqual(new Map());
        });

        it('elimina ids duplicados antes de consultar archivos', async () => {
            mockedFilesFindMany.mockResolvedValue([
                {
                    id: FILE_ID_ONE,
                    name: 'demanda.pdf',
                },
                {
                    id: FILE_ID_TWO,
                    name: 'anexo.pdf',
                },
            ]);

            const result = await getFileNamesByIds([
                FILE_ID_ONE,
                FILE_ID_ONE,
                FILE_ID_TWO,
            ]);

            expect(mockedFilesFindMany).toHaveBeenCalledWith({
                where: {
                    id: {
                        in: [FILE_ID_ONE, FILE_ID_TWO],
                    },
                },
                select: {
                    id: true,
                    name: true,
                },
            });

            expect(result).toEqual(
                new Map<string, string>([
                    [FILE_ID_ONE, 'demanda.pdf'],
                    [FILE_ID_TWO, 'anexo.pdf'],
                ]),
            );
        });
    });
});