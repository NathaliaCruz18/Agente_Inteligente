import prisma from '../../../../../../config/prisma_client';
import { findConversations, findTimezoneByUserId } from '../data/get_list.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    assistant_conversations: {
        findMany: jest.fn(),
    },
    preferences: {
        findUnique: jest.fn(),
    },
}));

type ConversationsResult = Awaited<ReturnType<typeof findConversations>>;
type PreferenceResult = Awaited<ReturnType<typeof findTimezoneByUserId>>;

type FindManyMock = jest.MockedFunction<(args: unknown) => Promise<ConversationsResult>>;

type FindUniqueMock = jest.MockedFunction<
    (args: unknown) => Promise<PreferenceResult>
>;

const mockedFindMany = prisma.assistant_conversations.findMany as unknown as FindManyMock;

const mockedFindUnique = prisma.preferences.findUnique as unknown as FindUniqueMock;

const WORKSPACE_ID = 'ws-1';
const USER_ID = '550e8400-e29b-41d4-a716-446655440000';

function buildConversationRows(): ConversationsResult {
    return [
        {
            id: '550e8400-e29b-41d4-a716-446655440001',
            title: 'Contrato',
            is_draft: false,
            folder_id: 'folder-1',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-02T00:00:00.000Z'),
        },
    ];
}

function buildPreference(): NonNullable<PreferenceResult> {
    return {
        timezone: 'America/Lima',
    };
}

describe('get_list.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('findConversations', () => {
        it('busca conversaciones por workspace sin filtro search', async () => {
            const rows = buildConversationRows();

            mockedFindMany.mockResolvedValue(rows);

            const result = await findConversations(WORKSPACE_ID, {});

            expect(mockedFindMany).toHaveBeenCalledWith({
                where: {
                    workspace_id: WORKSPACE_ID,
                },
                orderBy: { updated_at: 'desc' },
                select: {
                    id: true,
                    title: true,
                    is_draft: true,
                    folder_id: true,
                    created_at: true,
                    updated_at: true,
                },
            });

            expect(result).toEqual(rows);
        });

        it('busca conversaciones por workspace con filtro search insensitive', async () => {
            const rows = buildConversationRows();

            mockedFindMany.mockResolvedValue(rows);

            const result = await findConversations(WORKSPACE_ID, { search: 'contra' });

            expect(mockedFindMany).toHaveBeenCalledWith({
                where: {
                    workspace_id: WORKSPACE_ID,
                    title: {
                        contains: 'contra',
                        mode: 'insensitive',
                    },
                },
                orderBy: { updated_at: 'desc' },
                select: {
                    id: true,
                    title: true,
                    is_draft: true,
                    folder_id: true,
                    created_at: true,
                    updated_at: true,
                },
            });

            expect(result).toEqual(rows);
        });
    });

    describe('findTimezoneByUserId', () => {
        it('busca timezone por user_id con el select esperado', async () => {
            const preference = buildPreference();

            mockedFindUnique.mockResolvedValue(preference);

            const result = await findTimezoneByUserId(USER_ID);

            expect(mockedFindUnique).toHaveBeenCalledWith({
                where: { user_id: USER_ID },
                select: { timezone: true },
            });

            expect(result).toEqual(preference);
        });

        it('retorna null cuando no existen preferencias', async () => {
            mockedFindUnique.mockResolvedValue(null);

            const result = await findTimezoneByUserId(USER_ID);

            expect(mockedFindUnique).toHaveBeenCalledWith({
                where: { user_id: USER_ID },
                select: { timezone: true },
            });

            expect(result).toBeNull();
        });
    });
});