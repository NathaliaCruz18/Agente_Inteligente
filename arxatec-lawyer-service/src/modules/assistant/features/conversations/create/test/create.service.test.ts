import type { CreateRequest } from '../domain/create.payload';
import { createConversation } from '../data/create.repository';
import { createService } from '../presentation/create.service';

jest.mock('../data/create.repository', () => ({
    createConversation: jest.fn(),
}));

const mockedCreateConversation = jest.mocked(createConversation);

type CreateConversationResult = Awaited<ReturnType<typeof createConversation>>;

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';

function buildConversationMock(
    overrides: Partial<CreateConversationResult> = {},
): CreateConversationResult {
    return {
        id: '550e8400-e29b-41d4-a716-446655440000',
        title: 'Nueva conversación',
        is_draft: true,
        folder_id: null,
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        updated_at: new Date('2026-01-01T00:00:00.000Z'),
        workspace_id: WORKSPACE_ID,
        ...overrides,
    };
}

describe('createService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('llama a createConversation con el title recibido y workspace_id', async () => {
        const createRequest: CreateRequest = {
            title: 'Nueva conversación',
        };

        const mockConversation = buildConversationMock();

        mockedCreateConversation.mockResolvedValue(mockConversation);

        const result = await createService(createRequest, WORKSPACE_ID);

        expect(mockedCreateConversation).toHaveBeenCalledTimes(1);
        expect(mockedCreateConversation).toHaveBeenCalledWith({
            title: 'Nueva conversación',
            workspace_id: WORKSPACE_ID,
        });
        expect(result).toEqual(mockConversation);
    });

    it('envía title null cuando no se proporciona title', async () => {
        const createRequest: CreateRequest = {};

        const mockConversation = buildConversationMock({
            title: null,
        });

        mockedCreateConversation.mockResolvedValue(mockConversation);

        const result = await createService(createRequest, WORKSPACE_ID);

        expect(mockedCreateConversation).toHaveBeenCalledTimes(1);
        expect(mockedCreateConversation).toHaveBeenCalledWith({
            title: null,
            workspace_id: WORKSPACE_ID,
        });
        expect(result).toEqual(mockConversation);
    });
});