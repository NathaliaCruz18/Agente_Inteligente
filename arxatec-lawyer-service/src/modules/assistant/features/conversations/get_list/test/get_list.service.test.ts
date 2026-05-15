import { getListService } from '../presentation/get_list.service';
import { findConversations, findTimezoneByUserId } from '../data/get_list.repository';
import { toUserTimezoneISO } from '../../../../../../utils/date';

jest.mock('../data/get_list.repository', () => ({
    findConversations: jest.fn(),
    findTimezoneByUserId: jest.fn(),
}));

jest.mock('../../../../../../utils/date', () => ({
    toUserTimezoneISO: jest.fn(),
}));

const mockedFindConversations = findConversations as jest.MockedFunction<
    typeof findConversations
>;

const mockedFindTimezoneByUserId = findTimezoneByUserId as jest.MockedFunction<
    typeof findTimezoneByUserId
>;

const mockedToUserTimezoneISO = toUserTimezoneISO as jest.MockedFunction<
    typeof toUserTimezoneISO
>;

type ConversationRows = Awaited<ReturnType<typeof findConversations>>;
type ConversationRow = ConversationRows[number];
type PreferenceResult = NonNullable<Awaited<ReturnType<typeof findTimezoneByUserId>>>;

const WORKSPACE_ID = 'ws-1';
const USER_ID = '550e8400-e29b-41d4-a716-446655440000';

function buildConversationRow(overrides: Partial<ConversationRow> = {}): ConversationRow {
    return {
        id: '550e8400-e29b-41d4-a716-446655440001',
        title: 'Conversación 1',
        is_draft: false,
        folder_id: 'folder-1',
        created_at: new Date('2026-01-01T10:00:00.000Z'),
        updated_at: new Date('2026-01-02T12:00:00.000Z'),
        ...overrides,
    };
}

function buildPreference(timezone: string | null = 'America/Lima'): PreferenceResult {
    return { timezone };
}

describe('getListService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna conversaciones transformando fechas con timezone del usuario', async () => {
        const rows: ConversationRows = [
            buildConversationRow({
                id: '550e8400-e29b-41d4-a716-446655440001',
                title: 'Conversación 1',
                is_draft: false,
                folder_id: 'folder-1',
                created_at: new Date('2026-01-01T10:00:00.000Z'),
                updated_at: new Date('2026-01-02T12:00:00.000Z'),
            }),
            buildConversationRow({
                id: '550e8400-e29b-41d4-a716-446655440002',
                title: 'Conversación 2',
                is_draft: true,
                folder_id: null,
                created_at: new Date('2026-01-03T10:00:00.000Z'),
                updated_at: new Date('2026-01-04T12:00:00.000Z'),
            }),
        ];

        mockedFindConversations.mockResolvedValue(rows);
        mockedFindTimezoneByUserId.mockResolvedValue(buildPreference('America/Lima'));

        mockedToUserTimezoneISO
            .mockReturnValueOnce('2026-01-01T05:00:00-05:00')
            .mockReturnValueOnce('2026-01-02T07:00:00-05:00')
            .mockReturnValueOnce('2026-01-03T05:00:00-05:00')
            .mockReturnValueOnce('2026-01-04T07:00:00-05:00');

        const result = await getListService(WORKSPACE_ID, { search: 'conver' }, USER_ID);

        expect(mockedFindConversations).toHaveBeenCalledWith(WORKSPACE_ID, {
            search: 'conver',
        });
        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith(USER_ID);

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            1,
            rows[0].created_at,
            'America/Lima',
        );
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            2,
            rows[0].updated_at,
            'America/Lima',
        );
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            3,
            rows[1].created_at,
            'America/Lima',
        );
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            4,
            rows[1].updated_at,
            'America/Lima',
        );

        expect(result).toEqual([
            {
                id: '550e8400-e29b-41d4-a716-446655440001',
                title: 'Conversación 1',
                is_draft: false,
                folder_id: 'folder-1',
                created_at: '2026-01-01T05:00:00-05:00',
                updated_at: '2026-01-02T07:00:00-05:00',
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440002',
                title: 'Conversación 2',
                is_draft: true,
                folder_id: null,
                created_at: '2026-01-03T05:00:00-05:00',
                updated_at: '2026-01-04T07:00:00-05:00',
            },
        ]);
    });

    it('usa timezone undefined cuando el usuario no tiene preferencias', async () => {
        const rows: ConversationRows = [
            buildConversationRow({
                id: '550e8400-e29b-41d4-a716-446655440001',
                title: 'Conversación 1',
                is_draft: false,
                folder_id: 'folder-1',
                created_at: new Date('2026-01-01T10:00:00.000Z'),
                updated_at: new Date('2026-01-02T12:00:00.000Z'),
            }),
        ];

        mockedFindConversations.mockResolvedValue(rows);
        mockedFindTimezoneByUserId.mockResolvedValue(null);

        mockedToUserTimezoneISO
            .mockReturnValueOnce('2026-01-01T10:00:00.000Z')
            .mockReturnValueOnce('2026-01-02T12:00:00.000Z');

        const result = await getListService(WORKSPACE_ID, {}, USER_ID);

        expect(mockedFindConversations).toHaveBeenCalledWith(WORKSPACE_ID, {
            search: undefined,
        });
        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith(USER_ID);

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            1,
            rows[0].created_at,
            undefined,
        );
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            2,
            rows[0].updated_at,
            undefined,
        );

        expect(result).toEqual([
            {
                id: '550e8400-e29b-41d4-a716-446655440001',
                title: 'Conversación 1',
                is_draft: false,
                folder_id: 'folder-1',
                created_at: '2026-01-01T10:00:00.000Z',
                updated_at: '2026-01-02T12:00:00.000Z',
            },
        ]);
    });

    it('retorna lista vacía cuando no hay conversaciones', async () => {
        mockedFindConversations.mockResolvedValue([]);
        mockedFindTimezoneByUserId.mockResolvedValue(buildPreference('America/Lima'));

        const result = await getListService(WORKSPACE_ID, {}, USER_ID);

        expect(mockedFindConversations).toHaveBeenCalledWith(WORKSPACE_ID, {
            search: undefined,
        });
        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith(USER_ID);
        expect(mockedToUserTimezoneISO).not.toHaveBeenCalled();
        expect(result).toEqual([]);
    });
});