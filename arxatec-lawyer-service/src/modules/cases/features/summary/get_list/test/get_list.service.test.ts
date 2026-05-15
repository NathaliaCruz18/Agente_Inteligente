import type { CaseSummaryListItem } from '../../../../../../types';
import { findCaseSummaryByWorkspace } from '../data/get_list.repository';
import { getListService } from '../presentation/get_list.service';

jest.mock('../data/get_list.repository', () => ({
    findCaseSummaryByWorkspace: jest.fn(),
}));

const mockedFindCaseSummaryByWorkspace = jest.mocked(findCaseSummaryByWorkspace);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const SUMMARY_ID = '550e8400-e29b-41d4-a716-446655440020';

describe('summary getListService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna summaries encontrados por workspace', async () => {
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

        mockedFindCaseSummaryByWorkspace.mockResolvedValue(summaries);

        const result = await getListService(CASE_ID, WORKSPACE_ID);

        expect(mockedFindCaseSummaryByWorkspace).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(result).toEqual(summaries);
    });

    it('retorna array vacío cuando el repository no encuentra summaries', async () => {
        mockedFindCaseSummaryByWorkspace.mockResolvedValue([]);

        const result = await getListService(CASE_ID, WORKSPACE_ID);

        expect(mockedFindCaseSummaryByWorkspace).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(result).toEqual([]);
    });
});