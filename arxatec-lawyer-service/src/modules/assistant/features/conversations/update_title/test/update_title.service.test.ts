import { updateTitleService } from '../presentation/update_title.service';
import {
    findConversationWithMessages,
    updateConversationTitle,
} from '../data/update_title.repository';
import { findAssistantFolderByName } from '../../../messages/create/data/conversation.repository';
import { updateFolderName } from '../../../../../documents/features/folders/change_name/data/change_name.repository';
import { getLlmClient } from '../../../../../../infrastructure/llm';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

jest.mock('../data/update_title.repository', () => ({
    findConversationWithMessages: jest.fn(),
    updateConversationTitle: jest.fn(),
}));

jest.mock('../../../messages/create/data/conversation.repository', () => ({
    findAssistantFolderByName: jest.fn(),
}));

jest.mock('../../../../../documents/features/folders/change_name/data/change_name.repository', () => ({
    updateFolderName: jest.fn(),
}));

jest.mock('../../../../../../infrastructure/llm', () => ({
    getLlmClient: jest.fn(),
}));

const mockedFindConversation =
    findConversationWithMessages as jest.MockedFunction<typeof findConversationWithMessages>;

const mockedUpdateConversationTitle =
    updateConversationTitle as jest.MockedFunction<typeof updateConversationTitle>;

const mockedFindAssistantFolderByName =
    findAssistantFolderByName as jest.MockedFunction<typeof findAssistantFolderByName>;

const mockedUpdateFolderName =
    updateFolderName as jest.MockedFunction<typeof updateFolderName>;

const mockedGetLlmClient = getLlmClient as jest.MockedFunction<typeof getLlmClient>;

type ConversationResult = NonNullable<Awaited<ReturnType<typeof findConversationWithMessages>>>;
type UpdatedConversationResult = Awaited<ReturnType<typeof updateConversationTitle>>;
type FolderResult = NonNullable<Awaited<ReturnType<typeof findAssistantFolderByName>>>;
type UpdatedFolderResult = Awaited<ReturnType<typeof updateFolderName>>;

type MockLlmClient = {
    generate: jest.Mock<Promise<string>, [string, string]>;
    generateJson: jest.Mock<Promise<unknown>, [string, string]>;
};

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const FOLDER_ID = '550e8400-e29b-41d4-a716-446655440002';
const UPDATED_AT = new Date('2026-01-01T00:00:00.000Z');

function buildConversation(title: string | null = 'Old'): ConversationResult {
    return {
        id: CONVERSATION_ID,
        title,
        workspace_id: WORKSPACE_ID,
        is_draft: false,
        folder_id: FOLDER_ID,
        created_at: new Date('2025-12-31T00:00:00.000Z'),
        updated_at: new Date('2025-12-31T12:00:00.000Z'),
    };
}

function buildFolder(): FolderResult {
    return {
        id: FOLDER_ID,
    };
}

function buildUpdatedConversation(title: string | null): UpdatedConversationResult {
    return {
        id: CONVERSATION_ID,
        title,
        updated_at: UPDATED_AT,
    };
}

function buildUpdatedFolder(name: string): UpdatedFolderResult {
    return {
        id: FOLDER_ID,
        name,
        updated_at: UPDATED_AT,
    };
}

function buildLlmClient(title: string): MockLlmClient {
    return {
        generate: jest.fn<Promise<string>, [string, string]>().mockResolvedValue(title),
        generateJson: jest.fn<Promise<unknown>, [string, string]>(),
    };
}

function buildFailingLlmClient(): MockLlmClient {
    return {
        generate: jest
            .fn<Promise<string>, [string, string]>()
            .mockRejectedValue(new Error('llm failed')),
        generateJson: jest.fn<Promise<unknown>, [string, string]>(),
    };
}

function mockLlmClient(client: MockLlmClient): void {
    mockedGetLlmClient.mockReturnValue(client as ReturnType<typeof getLlmClient>);
}

describe('updateTitleService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('actualiza el título generado por IA y renombra la carpeta si existe', async () => {
        const conversation = buildConversation('Old');
        const folder = buildFolder();
        const llmClient = buildLlmClient('New Title');
        const updatedConversation = buildUpdatedConversation('New Title');
        const updatedFolder = buildUpdatedFolder('New Title - 550e8400-e29b-41d4-a716-446655440000');

        mockedFindConversation.mockResolvedValue(conversation);
        mockLlmClient(llmClient);
        mockedFindAssistantFolderByName.mockResolvedValue(folder);
        mockedUpdateConversationTitle.mockResolvedValue(updatedConversation);
        mockedUpdateFolderName.mockResolvedValue(updatedFolder);

        const result = await updateTitleService(CONVERSATION_ID, WORKSPACE_ID, 'Nuevo título');

        expect(mockedFindConversation).toHaveBeenCalledWith(CONVERSATION_ID, WORKSPACE_ID);
        expect(mockedGetLlmClient).toHaveBeenCalled();

        expect(llmClient.generate).toHaveBeenCalledWith(
            expect.stringContaining('Nuevo título'),
            expect.stringContaining('genera títulos breves'),
        );

        expect(mockedFindAssistantFolderByName).toHaveBeenCalledWith(
            WORKSPACE_ID,
            `Old - ${CONVERSATION_ID}`,
        );

        expect(mockedUpdateConversationTitle).toHaveBeenCalledWith(
            CONVERSATION_ID,
            'New Title',
        );

        expect(mockedUpdateFolderName).toHaveBeenCalledWith(
            FOLDER_ID,
            `New Title - ${CONVERSATION_ID}`,
        );

        expect(result).toEqual({
            id: CONVERSATION_ID,
            title: 'New Title',
            updated_at: UPDATED_AT,
        });
    });

    it('lanza 404 si la conversación no existe', async () => {
        mockedFindConversation.mockResolvedValue(null);

        await expect(
            updateTitleService(CONVERSATION_ID, WORKSPACE_ID, 'New'),
        ).rejects.toMatchObject({
            message: ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindConversation).toHaveBeenCalledWith(CONVERSATION_ID, WORKSPACE_ID);
        expect(mockedGetLlmClient).not.toHaveBeenCalled();
        expect(mockedFindAssistantFolderByName).not.toHaveBeenCalled();
        expect(mockedUpdateConversationTitle).not.toHaveBeenCalled();
        expect(mockedUpdateFolderName).not.toHaveBeenCalled();
    });

    it('actualiza el título y no renombra carpeta si no existe carpeta asociada', async () => {
        const conversation = buildConversation('Old');
        const llmClient = buildLlmClient('New Title');
        const updatedConversation = buildUpdatedConversation('New Title');

        mockedFindConversation.mockResolvedValue(conversation);
        mockLlmClient(llmClient);
        mockedFindAssistantFolderByName.mockResolvedValue(null);
        mockedUpdateConversationTitle.mockResolvedValue(updatedConversation);

        const result = await updateTitleService(CONVERSATION_ID, WORKSPACE_ID, 'Nuevo título');

        expect(mockedFindAssistantFolderByName).toHaveBeenCalledWith(
            WORKSPACE_ID,
            `Old - ${CONVERSATION_ID}`,
        );

        expect(mockedUpdateConversationTitle).toHaveBeenCalledWith(
            CONVERSATION_ID,
            'New Title',
        );

        expect(mockedUpdateFolderName).not.toHaveBeenCalled();

        expect(result).toEqual({
            id: CONVERSATION_ID,
            title: 'New Title',
            updated_at: UPDATED_AT,
        });
    });

    it('usa fallback "Consulta sin título" si falla la IA', async () => {
        const conversation = buildConversation(null);
        const folder = buildFolder();
        const llmClient = buildFailingLlmClient();
        const updatedConversation = buildUpdatedConversation('Consulta sin título');
        const updatedFolder = buildUpdatedFolder(
            `Consulta sin título - ${CONVERSATION_ID}`,
        );

        mockedFindConversation.mockResolvedValue(conversation);
        mockLlmClient(llmClient);
        mockedFindAssistantFolderByName.mockResolvedValue(folder);
        mockedUpdateConversationTitle.mockResolvedValue(updatedConversation);
        mockedUpdateFolderName.mockResolvedValue(updatedFolder);

        const result = await updateTitleService(CONVERSATION_ID, WORKSPACE_ID, 'algo');

        expect(mockedFindAssistantFolderByName).toHaveBeenCalledWith(
            WORKSPACE_ID,
            `Conversación - ${CONVERSATION_ID}`,
        );

        expect(mockedUpdateConversationTitle).toHaveBeenCalledWith(
            CONVERSATION_ID,
            'Consulta sin título',
        );

        expect(mockedUpdateFolderName).toHaveBeenCalledWith(
            FOLDER_ID,
            `Consulta sin título - ${CONVERSATION_ID}`,
        );

        expect(result).toEqual({
            id: CONVERSATION_ID,
            title: 'Consulta sin título',
            updated_at: UPDATED_AT,
        });
    });

    it('recorta el título generado a 50 caracteres', async () => {
        const longTitle =
            'Este es un título extremadamente largo que supera los cincuenta caracteres';

        const expectedTitle = longTitle.trim().slice(0, 50);

        const conversation = buildConversation('Old');
        const llmClient = buildLlmClient(longTitle);
        const updatedConversation = buildUpdatedConversation(expectedTitle);

        mockedFindConversation.mockResolvedValue(conversation);
        mockLlmClient(llmClient);
        mockedFindAssistantFolderByName.mockResolvedValue(null);
        mockedUpdateConversationTitle.mockResolvedValue(updatedConversation);

        const result = await updateTitleService(CONVERSATION_ID, WORKSPACE_ID, 'algo');

        expect(mockedUpdateConversationTitle).toHaveBeenCalledWith(
            CONVERSATION_ID,
            expectedTitle,
        );

        expect(result).toEqual({
            id: CONVERSATION_ID,
            title: expectedTitle,
            updated_at: UPDATED_AT,
        });
    });

    it('hace trim al título generado antes de guardar', async () => {
        const conversation = buildConversation('Old');
        const llmClient = buildLlmClient('   Título limpio   ');
        const updatedConversation = buildUpdatedConversation('Título limpio');

        mockedFindConversation.mockResolvedValue(conversation);
        mockLlmClient(llmClient);
        mockedFindAssistantFolderByName.mockResolvedValue(null);
        mockedUpdateConversationTitle.mockResolvedValue(updatedConversation);

        const result = await updateTitleService(CONVERSATION_ID, WORKSPACE_ID, 'algo');

        expect(mockedUpdateConversationTitle).toHaveBeenCalledWith(
            CONVERSATION_ID,
            'Título limpio',
        );

        expect(result.title).toBe('Título limpio');
    });
});