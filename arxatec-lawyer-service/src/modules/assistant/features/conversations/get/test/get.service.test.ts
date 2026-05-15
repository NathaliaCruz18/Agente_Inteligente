import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { toUserTimezoneISO } from '../../../../../../utils/date';
import { findConversationById, findTimezoneByUserId } from '../data/get.repository';
import { getService } from '../presentation/get.service';

jest.mock('../data/get.repository', () => ({
    findConversationById: jest.fn(),
    findTimezoneByUserId: jest.fn(),
}));

jest.mock('../../../../../../utils/date', () => ({
    toUserTimezoneISO: jest.fn(),
}));

jest.mock('../../../../../../utils', () => {
    class MockAppError extends Error {
        statusCode: number;

        constructor(message: string, statusCode: number) {
            super(message);
            this.name = 'AppError';
            this.statusCode = statusCode;
        }
    }

    return {
        AppError: MockAppError,
    };
});

const mockedFindConversation = findConversationById as jest.MockedFunction<
    typeof findConversationById
>;

const mockedFindTimezone = findTimezoneByUserId as jest.MockedFunction<
    typeof findTimezoneByUserId
>;

const mockedToUserTimezoneISO = toUserTimezoneISO as jest.MockedFunction<
    typeof toUserTimezoneISO
>;

type ConversationResult = NonNullable<Awaited<ReturnType<typeof findConversationById>>>;
type PreferencesResult = NonNullable<Awaited<ReturnType<typeof findTimezoneByUserId>>>;

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = 'ws-1';
const USER_ID = 'user-1';

const CREATED_AT = new Date('2023-01-01T00:00:00.000Z');
const UPDATED_AT = new Date('2023-01-02T00:00:00.000Z');

function buildConversation(overrides: Partial<ConversationResult> = {}): ConversationResult {
    return {
        id: CONVERSATION_ID,
        title: 'Test',
        is_draft: false,
        folder_id: 'folder-1',
        created_at: CREATED_AT,
        updated_at: UPDATED_AT,
        ...overrides,
    };
}

function buildPreferences(timezone: string): PreferencesResult {
    return {
        timezone,
    };
}

describe('getService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna la conversación con fechas convertidas a la timezone del usuario', async () => {
        const conversation = buildConversation();
        const preferences = buildPreferences('America/New_York');

        mockedFindConversation.mockResolvedValue(conversation);
        mockedFindTimezone.mockResolvedValue(preferences);

        mockedToUserTimezoneISO
            .mockReturnValueOnce('2022-12-31T19:00:00-05:00')
            .mockReturnValueOnce('2023-01-01T19:00:00-05:00');

        const result = await getService(CONVERSATION_ID, WORKSPACE_ID, USER_ID);

        expect(mockedFindConversation).toHaveBeenCalledWith(WORKSPACE_ID, CONVERSATION_ID);
        expect(mockedFindTimezone).toHaveBeenCalledWith(USER_ID);

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            1,
            conversation.created_at,
            'America/New_York',
        );

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            2,
            conversation.updated_at,
            'America/New_York',
        );

        expect(result).toEqual({
            id: CONVERSATION_ID,
            title: 'Test',
            is_draft: false,
            folder_id: 'folder-1',
            created_at: '2022-12-31T19:00:00-05:00',
            updated_at: '2023-01-01T19:00:00-05:00',
        });
    });

    it('retorna la conversación sin timezone cuando el usuario no tiene preferencias', async () => {
        const conversation = buildConversation({
            is_draft: true,
            folder_id: null,
        });

        mockedFindConversation.mockResolvedValue(conversation);
        mockedFindTimezone.mockResolvedValue(null);

        mockedToUserTimezoneISO
            .mockReturnValueOnce('2023-01-01T00:00:00.000Z')
            .mockReturnValueOnce('2023-01-02T00:00:00.000Z');

        const result = await getService(CONVERSATION_ID, WORKSPACE_ID, USER_ID);

        expect(mockedFindConversation).toHaveBeenCalledWith(WORKSPACE_ID, CONVERSATION_ID);
        expect(mockedFindTimezone).toHaveBeenCalledWith(USER_ID);

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            1,
            conversation.created_at,
            undefined,
        );

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            2,
            conversation.updated_at,
            undefined,
        );

        expect(result).toEqual({
            id: CONVERSATION_ID,
            title: 'Test',
            is_draft: true,
            folder_id: null,
            created_at: '2023-01-01T00:00:00.000Z',
            updated_at: '2023-01-02T00:00:00.000Z',
        });
    });

    it('lanza 404 si la conversación no existe', async () => {
        const preferences = buildPreferences('America/New_York');

        mockedFindConversation.mockResolvedValue(null);
        mockedFindTimezone.mockResolvedValue(preferences);

        await expect(getService(CONVERSATION_ID, WORKSPACE_ID, USER_ID)).rejects.toMatchObject({
            message: ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindConversation).toHaveBeenCalledWith(WORKSPACE_ID, CONVERSATION_ID);
        expect(mockedFindTimezone).toHaveBeenCalledWith(USER_ID);
        expect(mockedToUserTimezoneISO).not.toHaveBeenCalled();
    });
});