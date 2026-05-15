import prisma from '../../../../../../config/prisma_client';
import {
    deleteCaseEntityById,
    validateCaseBelongsToWorkspace,
} from '../data/delete.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
        },
        case_entities: {
            deleteMany: jest.fn(),
        },
    },
}));

type IdOnlyRow = { id: string };
type DeleteManyResult = { count: number };

const mockedCasesFindFirst = prisma.cases.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<IdOnlyRow | null>
>;

const mockedCaseEntitiesDeleteMany = prisma.case_entities.deleteMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<DeleteManyResult>
>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const ENTITY_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

describe('delete.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('validateCaseBelongsToWorkspace', () => {
        it('retorna true cuando el caso pertenece al workspace', async () => {
            mockedCasesFindFirst.mockResolvedValue({ id: CASE_ID });

            const result = await validateCaseBelongsToWorkspace(CASE_ID, WORKSPACE_ID);

            expect(mockedCasesFindFirst).toHaveBeenCalledTimes(1);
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

        it('retorna false cuando el caso no pertenece al workspace', async () => {
            mockedCasesFindFirst.mockResolvedValue(null);

            const result = await validateCaseBelongsToWorkspace(CASE_ID, WORKSPACE_ID);

            expect(mockedCasesFindFirst).toHaveBeenCalledTimes(1);
            expect(result).toBe(false);
        });
    });

    describe('deleteCaseEntityById', () => {
        it('elimina la entidad del caso y retorna la cantidad eliminada', async () => {
            mockedCaseEntitiesDeleteMany.mockResolvedValue({ count: 1 });

            const result = await deleteCaseEntityById(ENTITY_ID, CASE_ID, WORKSPACE_ID);

            expect(mockedCaseEntitiesDeleteMany).toHaveBeenCalledTimes(1);
            expect(mockedCaseEntitiesDeleteMany).toHaveBeenCalledWith({
                where: {
                    id: ENTITY_ID,
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
            });
            expect(result).toBe(1);
        });

        it('retorna 0 cuando no se elimina ninguna entidad', async () => {
            mockedCaseEntitiesDeleteMany.mockResolvedValue({ count: 0 });

            const result = await deleteCaseEntityById(ENTITY_ID, CASE_ID, WORKSPACE_ID);

            expect(result).toBe(0);
        });
    });
});