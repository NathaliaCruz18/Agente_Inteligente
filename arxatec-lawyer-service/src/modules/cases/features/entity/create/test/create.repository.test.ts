import prisma from '../../../../../../config/prisma_client';
import {
    createCaseEntity,
    validateCaseBelongsToWorkspace,
    validateCaseEntityName,
    validateFilesBelongToCase,
} from '../data/create.repository';
import { ENTITY_ROLES } from '../../../../../../types';
import type { CreateRepositoryInput } from '../domain/create.types';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
        },
        case_entities: {
            findFirst: jest.fn(),
            create: jest.fn(),
        },
        files: {
            count: jest.fn(),
        },
    },
}));

type IdOnlyRow = { id: string };

const mockedCasesFindFirst = prisma.cases.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<IdOnlyRow | null>
>;

const mockedCaseEntitiesFindFirst = prisma.case_entities.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<IdOnlyRow | null>
>;

const mockedFilesCount = prisma.files.count as unknown as jest.MockedFunction<
    (args: unknown) => Promise<number>
>;

const mockedCaseEntitiesCreate = prisma.case_entities.create as unknown as jest.MockedFunction<
    (args: unknown) => Promise<IdOnlyRow>
>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440001';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440002';

describe('create.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('validateCaseBelongsToWorkspace', () => {
        it('retorna true cuando el caso pertenece al workspace', async () => {
            mockedCasesFindFirst.mockResolvedValue({ id: CASE_ID });

            const result = await validateCaseBelongsToWorkspace(CASE_ID, WORKSPACE_ID);

            expect(mockedCasesFindFirst).toHaveBeenCalledWith({
                where: { id: CASE_ID, workspace_id: WORKSPACE_ID },
                select: { id: true },
            });
            expect(result).toBe(true);
        });

        it('retorna false cuando el caso no existe en el workspace', async () => {
            mockedCasesFindFirst.mockResolvedValue(null);

            const result = await validateCaseBelongsToWorkspace(CASE_ID, WORKSPACE_ID);

            expect(result).toBe(false);
        });
    });

    describe('validateCaseEntityName', () => {
        it('retorna true cuando ya existe una entidad con el mismo nombre en el caso', async () => {
            mockedCaseEntitiesFindFirst.mockResolvedValue({ id: 'entity-1' });

            const result = await validateCaseEntityName('Juan Pérez', CASE_ID, WORKSPACE_ID);

            expect(mockedCaseEntitiesFindFirst).toHaveBeenCalledWith({
                where: {
                    name: 'Juan Pérez',
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: { id: true },
            });
            expect(result).toBe(true);
        });

        it('retorna false cuando no existe una entidad con el mismo nombre', async () => {
            mockedCaseEntitiesFindFirst.mockResolvedValue(null);

            const result = await validateCaseEntityName('Juan Pérez', CASE_ID, WORKSPACE_ID);

            expect(result).toBe(false);
        });
    });

    describe('validateFilesBelongToCase', () => {
        it('retorna true sin consultar Prisma cuando no hay archivos', async () => {
            const result = await validateFilesBelongToCase([], CASE_ID, WORKSPACE_ID);

            expect(mockedFilesCount).not.toHaveBeenCalled();
            expect(result).toBe(true);
        });

        it('deduplica ids y retorna true cuando todos pertenecen al caso', async () => {
            mockedFilesCount.mockResolvedValue(2);

            const result = await validateFilesBelongToCase(
                [FILE_ID_ONE, FILE_ID_ONE, FILE_ID_TWO],
                CASE_ID,
                WORKSPACE_ID,
            );

            expect(mockedFilesCount).toHaveBeenCalledWith({
                where: {
                    id: { in: [FILE_ID_ONE, FILE_ID_TWO] },
                    cases_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
            });
            expect(result).toBe(true);
        });

        it('retorna false cuando algún archivo no pertenece al caso', async () => {
            mockedFilesCount.mockResolvedValue(1);

            const result = await validateFilesBelongToCase(
                [FILE_ID_ONE, FILE_ID_TWO],
                CASE_ID,
                WORKSPACE_ID,
            );

            expect(result).toBe(false);
        });
    });

    describe('createCaseEntity', () => {
        it('crea la entidad del caso con select mínimo', async () => {
            const input: CreateRepositoryInput = {
                case_id: CASE_ID,
                name: 'Juan Pérez',
                description: 'Persona mencionada en el expediente.',
                alias: ['JP'],
                rol: ENTITY_ROLES[0],
                reference_file_ids: [FILE_ID_ONE],
                reference_pages: [3],
            };

            mockedCaseEntitiesCreate.mockResolvedValue({ id: 'entity-1' });

            await createCaseEntity(input, WORKSPACE_ID);

            expect(mockedCaseEntitiesCreate).toHaveBeenCalledWith({
                data: {
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                    name: 'Juan Pérez',
                    description: 'Persona mencionada en el expediente.',
                    alias: ['JP'],
                    rol: ENTITY_ROLES[0],
                    reference_file_ids: [FILE_ID_ONE],
                    reference_pages: [3],
                },
                select: { id: true },
            });
        });
    });
});