import prisma from '../../../../../../config/prisma_client';
import type { CaseEntity } from '../../../../../../types';
import { ENTITY_ROLES } from '../../../../../../types';
import {
    getCaseEntityById,
    validateCaseBelongsToWorkspace,
} from '../data/get.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
        },
        case_entities: {
            findFirst: jest.fn(),
        },
    },
}));

type IdOnlyRow = { id: string };

const mockedCasesFindFirst = prisma.cases.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<IdOnlyRow | null>
>;

const mockedCaseEntitiesFindFirst = prisma.case_entities.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<CaseEntity | null>
>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const ENTITY_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

function buildEntity(): CaseEntity {
    return {
        id: ENTITY_ID,
        case_id: CASE_ID,
        workspace_id: WORKSPACE_ID,
        name: 'Juan Pérez',
        description: 'Persona mencionada en el expediente.',
        alias: ['JP'],
        rol: ENTITY_ROLES[0],
        reference_file_ids: [],
        reference_pages: [],
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        updated_at: new Date('2026-01-02T00:00:00.000Z'),
    };
}

describe('get.repository', () => {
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

    describe('getCaseEntityById', () => {
        it('busca la entidad por id, case_id y workspace_id con select mínimo', async () => {
            const entity = buildEntity();

            mockedCaseEntitiesFindFirst.mockResolvedValue(entity);

            const result = await getCaseEntityById(ENTITY_ID, CASE_ID, WORKSPACE_ID);

            expect(mockedCaseEntitiesFindFirst).toHaveBeenCalledTimes(1);
            expect(mockedCaseEntitiesFindFirst).toHaveBeenCalledWith({
                where: {
                    id: ENTITY_ID,
                    case_id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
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
            expect(result).toEqual(entity);
        });

        it('retorna null cuando la entidad no existe', async () => {
            mockedCaseEntitiesFindFirst.mockResolvedValue(null);

            const result = await getCaseEntityById(ENTITY_ID, CASE_ID, WORKSPACE_ID);

            expect(result).toBeNull();
        });
    });
});