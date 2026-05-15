import { CASES_SUMMARY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { findCaseSummaryById } from '../data/get.repository';
import { getService } from '../presentation/get.service';

jest.mock('../data/get.repository', () => ({
    findCaseSummaryById: jest.fn(),
}));

const mockedFindCaseSummaryById = jest.mocked(findCaseSummaryById);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const SUMMARY_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

type FindCaseSummaryByIdResult = Awaited<ReturnType<typeof findCaseSummaryById>>;

describe('getService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna el summary cuando existe', async () => {
        const summary: FindCaseSummaryByIdResult = {
            id: SUMMARY_ID,
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            summary: 'Resumen del caso',
            version: 1,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-02T00:00:00.000Z'),
        };

        mockedFindCaseSummaryById.mockResolvedValue(summary);

        const result = await getService(CASE_ID, SUMMARY_ID, WORKSPACE_ID);

        expect(mockedFindCaseSummaryById).toHaveBeenCalledWith(
            CASE_ID,
            SUMMARY_ID,
            WORKSPACE_ID,
        );

        expect(result).toEqual(summary);
    });

    it('lanza AppError 404 cuando no existe el summary', async () => {
        mockedFindCaseSummaryById.mockResolvedValue(null);

        await expect(getService(CASE_ID, SUMMARY_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_SUMMARY_MESSAGES.SUMMARY_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedFindCaseSummaryById).toHaveBeenCalledWith(
            CASE_ID,
            SUMMARY_ID,
            WORKSPACE_ID,
        );
    });
});