import prisma from '../../../../../../config/prisma_client';
import type { CaseSummaryListItem } from '../../../../../../types';
import { findCaseSummaryByWorkspace } from '../data/get_list.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
        },
        case_summary: {
            findMany: jest.fn(),
        },
    },
}));

const mockedCasesFindFirst = prisma.cases.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<{ id: string } | null>
>;

const mockedCaseSummaryFindMany = prisma.case_summary.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<CaseSummaryListItem[]>
>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const SUMMARY_ID = '550e8400-e29b-41d4-a716-446655440020';
const REFERENCE_CODE = 'REF-001';

describe('summary get_list repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('busca el caso por id o reference_code cuando idOrCode tiene longitud 36 y retorna summaries', async () => {
        const summaries: CaseSummaryListItem[] = [
            {
                id: SUMMARY_ID,
                case_id: CASE_ID,
                workspace_id: WORKSPACE_ID,
                version: 2,
                created_at: new Date('2026-01-02T00:00:00.000Z'),
                updated_at: new Date('2026-01-02T01:00:00.000Z'),
            },
        ];

        mockedCasesFindFirst.mockResolvedValue({ id: CASE_ID });
        mockedCaseSummaryFindMany.mockResolvedValue(summaries);

        const result = await findCaseSummaryByWorkspace(CASE_ID, WORKSPACE_ID);

        expect(mockedCasesFindFirst).toHaveBeenCalledWith({
            where: {
                workspace_id: WORKSPACE_ID,
                OR: [{ id: CASE_ID }, { reference_code: CASE_ID }],
            },
            select: { id: true },
        });

        expect(mockedCaseSummaryFindMany).toHaveBeenCalledWith({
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
                version: true,
                created_at: true,
                updated_at: true,
            },
        });

        expect(result).toEqual(summaries);
    });

    it('busca el caso solo por reference_code cuando idOrCode no tiene longitud 36', async () => {
        const summaries: CaseSummaryListItem[] = [
            {
                id: SUMMARY_ID,
                case_id: CASE_ID,
                workspace_id: WORKSPACE_ID,
                version: 1,
                created_at: new Date('2026-01-01T00:00:00.000Z'),
                updated_at: new Date('2026-01-01T01:00:00.000Z'),
            },
        ];

        mockedCasesFindFirst.mockResolvedValue({ id: CASE_ID });
        mockedCaseSummaryFindMany.mockResolvedValue(summaries);

        const result = await findCaseSummaryByWorkspace(REFERENCE_CODE, WORKSPACE_ID);

        expect(mockedCasesFindFirst).toHaveBeenCalledWith({
            where: {
                workspace_id: WORKSPACE_ID,
                reference_code: REFERENCE_CODE,
            },
            select: { id: true },
        });

        expect(mockedCaseSummaryFindMany).toHaveBeenCalledWith({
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
                version: true,
                created_at: true,
                updated_at: true,
            },
        });

        expect(result).toEqual(summaries);
    });

    it('retorna array vacío cuando el caso no existe en el workspace', async () => {
        mockedCasesFindFirst.mockResolvedValue(null);

        const result = await findCaseSummaryByWorkspace(CASE_ID, WORKSPACE_ID);

        expect(mockedCasesFindFirst).toHaveBeenCalledWith({
            where: {
                workspace_id: WORKSPACE_ID,
                OR: [{ id: CASE_ID }, { reference_code: CASE_ID }],
            },
            select: { id: true },
        });

        expect(mockedCaseSummaryFindMany).not.toHaveBeenCalled();
        expect(result).toEqual([]);
    });

    it('retorna array vacío cuando el caso existe pero no tiene summaries', async () => {
        mockedCasesFindFirst.mockResolvedValue({ id: CASE_ID });
        mockedCaseSummaryFindMany.mockResolvedValue([]);

        const result = await findCaseSummaryByWorkspace(CASE_ID, WORKSPACE_ID);

        expect(mockedCaseSummaryFindMany).toHaveBeenCalledWith({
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
                version: true,
                created_at: true,
                updated_at: true,
            },
        });

        expect(result).toEqual([]);
    });
});