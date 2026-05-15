import { searchService } from '../presentation/search.service';
import {
    searchConversationsByContent,
    findTimezoneByUserId,
} from '../data/search.repository';
import { toUserTimezoneISO } from '../../../../../../utils/date';

jest.mock('../data/search.repository', () => ({
    searchConversationsByContent: jest.fn(),
    findTimezoneByUserId: jest.fn(),
}));

jest.mock('../../../../../../utils/date', () => ({
    toUserTimezoneISO: jest.fn(),
}));

const mockedSearchConversationsByContent =
    searchConversationsByContent as jest.MockedFunction<
        typeof searchConversationsByContent
    >;

const mockedFindTimezoneByUserId = findTimezoneByUserId as jest.MockedFunction<
    typeof findTimezoneByUserId
>;

const mockedToUserTimezoneISO = toUserTimezoneISO as jest.MockedFunction<
    typeof toUserTimezoneISO
>;

type RawSearchRows = Awaited<ReturnType<typeof searchConversationsByContent>>;
type RawSearchRow = RawSearchRows[number];
type PreferenceResult = NonNullable<Awaited<ReturnType<typeof findTimezoneByUserId>>>;

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const USER_ID = '550e8400-e29b-41d4-a716-446655440001';

function buildRawSearchRow(overrides: Partial<RawSearchRow> = {}): RawSearchRow {
    return {
        conversation_id: '550e8400-e29b-41d4-a716-446655440002',
        title: 'Contrato laboral',
        updated_at: new Date('2026-01-02T12:00:00.000Z'),
        message_id: '550e8400-e29b-41d4-a716-446655440003',
        content: 'Contenido relacionado con contrato laboral',
        role: 'USER',
        message_created_at: new Date('2026-01-01T10:00:00.000Z'),
        rank: 0.8,
        ...overrides,
    };
}

function buildPreference(timezone: string | null = 'America/Lima'): PreferenceResult {
    return { timezone };
}

describe('searchService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('agrupa resultados por conversación y convierte updated_at con timezone del usuario', async () => {
        const firstMessageDate = new Date('2026-01-01T10:00:00.000Z');
        const secondMessageDate = new Date('2026-01-01T11:00:00.000Z');
        const conversationUpdatedAt = new Date('2026-01-02T12:00:00.000Z');

        const rows: RawSearchRows = [
            buildRawSearchRow({
                conversation_id: '550e8400-e29b-41d4-a716-446655440002',
                title: 'Contrato laboral',
                updated_at: conversationUpdatedAt,
                message_id: '550e8400-e29b-41d4-a716-446655440003',
                content: 'Primer match del contrato',
                role: 'USER',
                message_created_at: firstMessageDate,
                rank: 0.9,
            }),
            buildRawSearchRow({
                conversation_id: '550e8400-e29b-41d4-a716-446655440002',
                title: 'Contrato laboral',
                updated_at: conversationUpdatedAt,
                message_id: '550e8400-e29b-41d4-a716-446655440004',
                content: 'Segundo match del contrato',
                role: 'ASSISTANT',
                message_created_at: secondMessageDate,
                rank: 0.7,
            }),
        ];

        mockedSearchConversationsByContent.mockResolvedValue(rows);
        mockedFindTimezoneByUserId.mockResolvedValue(buildPreference('America/Lima'));
        mockedToUserTimezoneISO.mockReturnValueOnce('2026-01-02T07:00:00-05:00');

        const result = await searchService(
            WORKSPACE_ID,
            { query: 'contrato' },
            USER_ID,
        );

        expect(mockedSearchConversationsByContent).toHaveBeenCalledWith(
            WORKSPACE_ID,
            'contrato',
        );
        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith(USER_ID);

        expect(mockedToUserTimezoneISO).toHaveBeenCalledTimes(1);
        expect(mockedToUserTimezoneISO).toHaveBeenCalledWith(
            conversationUpdatedAt,
            'America/Lima',
        );

        expect(result).toEqual([
            {
                conversation_id: '550e8400-e29b-41d4-a716-446655440002',
                title: 'Contrato laboral',
                updated_at: '2026-01-02T07:00:00-05:00',
                matches: [
                    {
                        message_id: '550e8400-e29b-41d4-a716-446655440003',
                        content: 'Primer match del contrato',
                        role: 'USER',
                        created_at: firstMessageDate,
                    },
                    {
                        message_id: '550e8400-e29b-41d4-a716-446655440004',
                        content: 'Segundo match del contrato',
                        role: 'ASSISTANT',
                        created_at: secondMessageDate,
                    },
                ],
            },
        ]);
    });

    it('mantiene conversaciones separadas cuando los matches pertenecen a conversaciones distintas', async () => {
        const firstUpdatedAt = new Date('2026-01-02T12:00:00.000Z');
        const secondUpdatedAt = new Date('2026-01-03T12:00:00.000Z');

        const rows: RawSearchRows = [
            buildRawSearchRow({
                conversation_id: '550e8400-e29b-41d4-a716-446655440002',
                title: 'Contrato laboral',
                updated_at: firstUpdatedAt,
                message_id: '550e8400-e29b-41d4-a716-446655440003',
                content: 'Match de contrato laboral',
            }),
            buildRawSearchRow({
                conversation_id: '550e8400-e29b-41d4-a716-446655440004',
                title: 'Contrato civil',
                updated_at: secondUpdatedAt,
                message_id: '550e8400-e29b-41d4-a716-446655440005',
                content: 'Match de contrato civil',
            }),
        ];

        mockedSearchConversationsByContent.mockResolvedValue(rows);
        mockedFindTimezoneByUserId.mockResolvedValue(buildPreference('America/Lima'));
        mockedToUserTimezoneISO
            .mockReturnValueOnce('2026-01-02T07:00:00-05:00')
            .mockReturnValueOnce('2026-01-03T07:00:00-05:00');

        const result = await searchService(
            WORKSPACE_ID,
            { query: 'contrato' },
            USER_ID,
        );

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            1,
            firstUpdatedAt,
            'America/Lima',
        );
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            2,
            secondUpdatedAt,
            'America/Lima',
        );

        expect(result).toHaveLength(2);
        expect(result[0]).toMatchObject({
            conversation_id: '550e8400-e29b-41d4-a716-446655440002',
            title: 'Contrato laboral',
            updated_at: '2026-01-02T07:00:00-05:00',
        });
        expect(result[1]).toMatchObject({
            conversation_id: '550e8400-e29b-41d4-a716-446655440004',
            title: 'Contrato civil',
            updated_at: '2026-01-03T07:00:00-05:00',
        });
    });

    it('usa timezone undefined cuando el usuario no tiene preferencias', async () => {
        const updatedAt = new Date('2026-01-02T12:00:00.000Z');

        const rows: RawSearchRows = [
            buildRawSearchRow({
                updated_at: updatedAt,
            }),
        ];

        mockedSearchConversationsByContent.mockResolvedValue(rows);
        mockedFindTimezoneByUserId.mockResolvedValue(null);
        mockedToUserTimezoneISO.mockReturnValueOnce('2026-01-02T12:00:00.000Z');

        const result = await searchService(
            WORKSPACE_ID,
            { query: 'contrato' },
            USER_ID,
        );

        expect(mockedToUserTimezoneISO).toHaveBeenCalledWith(updatedAt, undefined);
        expect(result[0].updated_at).toBe('2026-01-02T12:00:00.000Z');
    });

    it('retorna lista vacía cuando no hay resultados', async () => {
        mockedSearchConversationsByContent.mockResolvedValue([]);
        mockedFindTimezoneByUserId.mockResolvedValue(buildPreference('America/Lima'));

        const result = await searchService(
            WORKSPACE_ID,
            { query: 'contrato' },
            USER_ID,
        );

        expect(result).toEqual([]);
        expect(mockedToUserTimezoneISO).not.toHaveBeenCalled();
    });
});