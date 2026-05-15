import prisma from '../../../../../../config/prisma_client';

import { archiveCase, findCase } from '../data/archive.repository';
import { CASE_STATUS } from '../../../../../../types';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
            update: jest.fn(),
        },
    },
}));

type CaseRow = NonNullable<Awaited<ReturnType<typeof findCase>>>;

const mockedPrisma = prisma as unknown as {
    cases: {
        findFirst: jest.MockedFunction<(args: unknown) => Promise<CaseRow | null>>;
        update: jest.MockedFunction<(args: unknown) => Promise<{ id: string }>>;
    };
};

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';

function buildCaseRow(overrides: Partial<CaseRow> = {}): CaseRow {
    return {
        id: CASE_ID,
        status: CASE_STATUS.IN_PROGRESS,
        archived: false,
        created_by_user_id: USER_ID,
        ...overrides,
    };
}

describe('archive.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('findCase', () => {
        it('busca un caso por id y workspace con select mínimo', async () => {
            const caseRow = buildCaseRow();

            mockedPrisma.cases.findFirst.mockResolvedValue(caseRow);

            const result = await findCase(CASE_ID, WORKSPACE_ID);

            expect(result).toEqual(caseRow);

            expect(mockedPrisma.cases.findFirst).toHaveBeenCalledTimes(1);
            expect(mockedPrisma.cases.findFirst).toHaveBeenCalledWith({
                where: {
                    id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    status: true,
                    archived: true,
                    created_by_user_id: true,
                },
            });
        });

        it('retorna null cuando no existe el caso', async () => {
            mockedPrisma.cases.findFirst.mockResolvedValue(null);

            const result = await findCase(CASE_ID, WORKSPACE_ID);

            expect(result).toBeNull();

            expect(mockedPrisma.cases.findFirst).toHaveBeenCalledTimes(1);
            expect(mockedPrisma.cases.findFirst).toHaveBeenCalledWith({
                where: {
                    id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    status: true,
                    archived: true,
                    created_by_user_id: true,
                },
            });
        });
    });

    describe('archiveCase', () => {
        it('marca el caso como archivado', async () => {
            mockedPrisma.cases.update.mockResolvedValue({ id: CASE_ID });

            await archiveCase(CASE_ID);

            expect(mockedPrisma.cases.update).toHaveBeenCalledTimes(1);
            expect(mockedPrisma.cases.update).toHaveBeenCalledWith({
                where: { id: CASE_ID },
                data: { archived: true },
                select: { id: true },
            });
        });
    });
});