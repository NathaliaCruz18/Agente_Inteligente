import prisma from '../../../../../../config/prisma_client';
import { findCaseSummaryById } from '../data/get.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        case_summary: {
            findFirst: jest.fn(),
        },
    },
}));

const mockedCaseSummaryFindFirst = jest.mocked(prisma.case_summary.findFirst);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const SUMMARY_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

type FindCaseSummaryByIdResult = Awaited<ReturnType<typeof findCaseSummaryById>>;

describe('summary get repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('findCaseSummaryById busca summary por case_id, id y workspace_id con select mínimo', async () => {
        const summary: FindCaseSummaryByIdResult = {
            id: SUMMARY_ID,
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            summary: 'Resumen del caso',
            version: 1,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-02T00:00:00.000Z'),
        };

        mockedCaseSummaryFindFirst.mockResolvedValue(summary);

        const result = await findCaseSummaryById(CASE_ID, SUMMARY_ID, WORKSPACE_ID);

        expect(mockedCaseSummaryFindFirst).toHaveBeenCalledWith({
            where: {
                case_id: CASE_ID,
                id: SUMMARY_ID,
                workspace_id: WORKSPACE_ID,
            },
            select: {
                id: true,
                case_id: true,
                workspace_id: true,
                summary: true,
                version: true,
                created_at: true,
                updated_at: true,
            },
        });

        expect(result).toEqual(summary);
    });

    it('findCaseSummaryById retorna null cuando no existe el summary', async () => {
        mockedCaseSummaryFindFirst.mockResolvedValue(null);

        const result = await findCaseSummaryById(CASE_ID, SUMMARY_ID, WORKSPACE_ID);

        expect(result).toBeNull();
    });
});