import prisma from '../../../../../../config/prisma_client';
import { findConversationById, findTimezoneByUserId } from '../data/get.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    assistant_conversations: {
        findFirst: jest.fn(),
    },
    preferences: {
        findUnique: jest.fn(),
    },
}));

type ConversationResult = NonNullable<Awaited<ReturnType<typeof findConversationById>>>;
type PreferenceResult = NonNullable<Awaited<ReturnType<typeof findTimezoneByUserId>>>;

type ConversationFindFirstMock = jest.MockedFunction<
    (args: unknown) => Promise<ConversationResult | null>
>;

type PreferencesFindUniqueMock = jest.MockedFunction<
    (args: unknown) => Promise<PreferenceResult | null>
>;

const mockedConversationFindFirst = prisma.assistant_conversations
    .findFirst as unknown as ConversationFindFirstMock;

const mockedPreferencesFindUnique = prisma.preferences
    .findUnique as unknown as PreferencesFindUniqueMock;

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = 'ws-1';
const USER_ID = 'user-1';

function buildConversation(): ConversationResult {
    return {
        id: CONVERSATION_ID,
        title: 'Test',
        is_draft: false,
        folder_id: 'folder-1',
        created_at: new Date('2023-01-01T00:00:00.000Z'),
        updated_at: new Date('2023-01-02T00:00:00.000Z'),
    };
}

function buildPreference(): PreferenceResult {
    return {
        timezone: 'America/New_York',
    };
}

describe('get.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('findConversationById', () => {
        it('busca la conversación por workspace_id e id con el select esperado', async () => {
            const conversation = buildConversation();

            mockedConversationFindFirst.mockResolvedValue(conversation);

            const result = await findConversationById(WORKSPACE_ID, CONVERSATION_ID);

            expect(mockedConversationFindFirst).toHaveBeenCalledWith({
                where: {
                    id: CONVERSATION_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    title: true,
                    is_draft: true,
                    folder_id: true,
                    created_at: true,
                    updated_at: true,
                },
            });

            expect(result).toEqual(conversation);
        });
    });

    describe('findTimezoneByUserId', () => {
        it('busca timezone por user_id con el select esperado', async () => {
            const preference = buildPreference();

            mockedPreferencesFindUnique.mockResolvedValue(preference);

            const result = await findTimezoneByUserId(USER_ID);

            expect(mockedPreferencesFindUnique).toHaveBeenCalledWith({
                where: { user_id: USER_ID },
                select: { timezone: true },
            });

            expect(result).toEqual(preference);
        });

        it('retorna null si no encuentra preferencias', async () => {
            mockedPreferencesFindUnique.mockResolvedValue(null);

            const result = await findTimezoneByUserId(USER_ID);

            expect(mockedPreferencesFindUnique).toHaveBeenCalledWith({
                where: { user_id: USER_ID },
                select: { timezone: true },
            });

            expect(result).toBeNull();
        });
    });
});