import prisma from '../../../../../../config/prisma_client';
import type { UpdateCaseEntityRepositoryInput } from '../domain/update.types';
import { ENTITY_ROLES } from '../../../../../../types';
import {
    updateCaseEntityForWorkspaceAndCase,
    validateCaseBelongsToWorkspace,
    validateCaseEntityExists,
    validateCaseEntityNameExists,
    validateFilesBelongToCase,
} from '../data/update.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
        },
        case_entities: {
            findFirst: jest.fn(),
            updateMany: jest.fn(),
        },
        files: {
            count: jest.fn(),
        },
    },
}));

type FindFirstIdResult = { id: string };
type DeleteOrUpdateManyResult = { count: number };

type FindFirstMock = (args: unknown) => Promise<FindFirstIdResult | null>;
type CountMock = (args: unknown) => Promise<number>;
type UpdateManyMock = (args: unknown) => Promise<DeleteOrUpdateManyResult>;

const mockedCasesFindFirst = prisma.cases.findFirst as unknown as jest.MockedFunction<FindFirstMock>;

const mockedCaseEntitiesFindFirst = prisma.case_entities
    .findFirst as unknown as jest.MockedFunction<FindFirstMock>;

const mockedCaseEntitiesUpdateMany = prisma.case_entities
    .updateMany as unknown as jest.MockedFunction<UpdateManyMock>;

const mockedFilesCount = prisma.files.count as unknown as jest.MockedFunction<CountMock>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const ENTITY_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440101';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440102';

describe('update.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('validateCaseBelongsToWorkspace', () => {
        it('retorna true cuando el caso existe en el workspace', async () => {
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

    describe('validateCaseEntityExists', () => {
        it('retorna true cuando la entidad existe en el caso y workspace', async () => {
            mockedCaseEntitiesFindFirst.mockResolvedValue({ id: ENTITY_ID });

            const result = await validateCaseEntityExists(ENTITY_ID, CASE_ID, WORKSPACE_ID);

            expect(mockedCaseEntitiesFindFirst).toHaveBeenCalledWith({
                where: {
                    id: ENTITY_ID,
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                },
            });

            expect(result).toBe(true);
        });

        it('retorna false cuando la entidad no existe', async () => {
            mockedCaseEntitiesFindFirst.mockResolvedValue(null);

            const result = await validateCaseEntityExists(ENTITY_ID, CASE_ID, WORKSPACE_ID);

            expect(result).toBe(false);
        });
    });

    describe('validateCaseEntityNameExists', () => {
        it('retorna true cuando existe otra entidad con el mismo nombre', async () => {
            mockedCaseEntitiesFindFirst.mockResolvedValue({ id: 'other-entity-id' });

            const result = await validateCaseEntityNameExists(
                'Juan Pérez',
                CASE_ID,
                WORKSPACE_ID,
                ENTITY_ID,
            );

            expect(mockedCaseEntitiesFindFirst).toHaveBeenCalledWith({
                where: {
                    name: 'Juan Pérez',
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                    id: {
                        not: ENTITY_ID,
                    },
                },
                select: {
                    id: true,
                },
            });

            expect(result).toBe(true);
        });

        it('retorna false cuando no existe otra entidad con el mismo nombre', async () => {
            mockedCaseEntitiesFindFirst.mockResolvedValue(null);

            const result = await validateCaseEntityNameExists(
                'Juan Pérez',
                CASE_ID,
                WORKSPACE_ID,
                ENTITY_ID,
            );

            expect(result).toBe(false);
        });
    });

    describe('validateFilesBelongToCase', () => {
        it('retorna true sin consultar prisma cuando no hay file_ids', async () => {
            const result = await validateFilesBelongToCase([], CASE_ID, WORKSPACE_ID);

            expect(mockedFilesCount).not.toHaveBeenCalled();
            expect(result).toBe(true);
        });

        it('retorna true cuando todos los archivos pertenecen al caso', async () => {
            mockedFilesCount.mockResolvedValue(2);

            const result = await validateFilesBelongToCase(
                [FILE_ID_ONE, FILE_ID_TWO],
                CASE_ID,
                WORKSPACE_ID,
            );

            expect(mockedFilesCount).toHaveBeenCalledWith({
                where: {
                    id: {
                        in: [FILE_ID_ONE, FILE_ID_TWO],
                    },
                    cases_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
            });

            expect(result).toBe(true);
        });

        it('deduplica file_ids antes de validar pertenencia', async () => {
            mockedFilesCount.mockResolvedValue(1);

            const result = await validateFilesBelongToCase(
                [FILE_ID_ONE, FILE_ID_ONE],
                CASE_ID,
                WORKSPACE_ID,
            );

            expect(mockedFilesCount).toHaveBeenCalledWith({
                where: {
                    id: {
                        in: [FILE_ID_ONE],
                    },
                    cases_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
            });

            expect(result).toBe(true);
        });

        it('retorna false cuando no todos los archivos pertenecen al caso', async () => {
            mockedFilesCount.mockResolvedValue(1);

            const result = await validateFilesBelongToCase(
                [FILE_ID_ONE, FILE_ID_TWO],
                CASE_ID,
                WORKSPACE_ID,
            );

            expect(result).toBe(false);
        });
    });

    describe('updateCaseEntityForWorkspaceAndCase', () => {
        it('actualiza la entidad filtrando por entity_id, workspace_id y case_id', async () => {
            const data: UpdateCaseEntityRepositoryInput = {
                name: 'Juan Pérez actualizado',
                description: 'Descripción actualizada',
                alias: ['JP'],
                rol: ENTITY_ROLES[0],
                reference_file_ids: [FILE_ID_ONE],
                reference_pages: [2],
            };

            mockedCaseEntitiesUpdateMany.mockResolvedValue({ count: 1 });

            const result = await updateCaseEntityForWorkspaceAndCase(
                ENTITY_ID,
                WORKSPACE_ID,
                CASE_ID,
                data,
            );

            expect(mockedCaseEntitiesUpdateMany).toHaveBeenCalledWith({
                where: {
                    id: ENTITY_ID,
                    workspace_id: WORKSPACE_ID,
                    case_id: CASE_ID,
                },
                data,
            });

            expect(result).toBe(1);
        });
    });
});