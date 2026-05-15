import { updateService } from '../presentation/update.service';
import {
    findAssistantFolderByName,
    getConversationById,
    updateConversation,
    updateFolderName,
} from '../data/update.repository';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

jest.mock('../data/update.repository', () => ({
    findAssistantFolderByName: jest.fn(),
    getConversationById: jest.fn(),
    updateConversation: jest.fn(),
    updateFolderName: jest.fn(),
}));

const mockedFindAssistantFolderByName =
    findAssistantFolderByName as jest.MockedFunction<typeof findAssistantFolderByName>;

const mockedGetConversationById =
    getConversationById as jest.MockedFunction<typeof getConversationById>;

const mockedUpdateConversation =
    updateConversation as jest.MockedFunction<typeof updateConversation>;

const mockedUpdateFolderName =
    updateFolderName as jest.MockedFunction<typeof updateFolderName>;

type ConversationResult = NonNullable<Awaited<ReturnType<typeof getConversationById>>>;
type FolderResult = NonNullable<Awaited<ReturnType<typeof findAssistantFolderByName>>>;
type UpdatedConversationResult = Awaited<ReturnType<typeof updateConversation>>;
type UpdatedFolderResult = Awaited<ReturnType<typeof updateFolderName>>;

const CONVERSATION_ID = 'conv-1';
const WORKSPACE_ID = 'ws-1';
const FOLDER_ID = 'folder-1';

function buildConversation(title: string | null = 'Old'): ConversationResult {
    return {
        id: CONVERSATION_ID,
        workspace_id: WORKSPACE_ID,
        title,
    };
}

function buildFolder(): FolderResult {
    return {
        id: FOLDER_ID,
    };
}

function buildUpdatedConversation(title: string | null = 'New'): UpdatedConversationResult {
    return {
        id: CONVERSATION_ID,
        title,
        is_draft: false,
        folder_id: FOLDER_ID,
        workspace_id: WORKSPACE_ID,
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        updated_at: new Date('2026-01-02T00:00:00.000Z'),
    };
}

function buildUpdatedFolder(name: string): UpdatedFolderResult {
    return {
        id: FOLDER_ID,
        name,
        updated_at: new Date('2026-01-02T00:00:00.000Z'),
    };
}

describe('updateService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('actualiza la conversación y renombra la carpeta asociada cuando cambia el title', async () => {
        const conversation = buildConversation('Old');
        const folder = buildFolder();
        const updatedConversation = buildUpdatedConversation('New');
        const updatedFolder = buildUpdatedFolder('New - conv-1');

        mockedGetConversationById.mockResolvedValue(conversation);
        mockedFindAssistantFolderByName.mockResolvedValue(folder);
        mockedUpdateConversation.mockResolvedValue(updatedConversation);
        mockedUpdateFolderName.mockResolvedValue(updatedFolder);

        await updateService(CONVERSATION_ID, { title: 'New' }, WORKSPACE_ID);

        expect(mockedGetConversationById).toHaveBeenCalledWith(CONVERSATION_ID, WORKSPACE_ID);

        expect(mockedFindAssistantFolderByName).toHaveBeenCalledWith(
            WORKSPACE_ID,
            'Old - conv-1',
        );

        expect(mockedUpdateConversation).toHaveBeenCalledWith(CONVERSATION_ID, {
            title: 'New',
        });

        expect(mockedUpdateFolderName).toHaveBeenCalledWith(
            FOLDER_ID,
            'New - conv-1',
        );
    });

    it('lanza 404 si la conversación no existe', async () => {
        mockedGetConversationById.mockResolvedValue(null);

        await expect(
            updateService(CONVERSATION_ID, { title: 'New' }, WORKSPACE_ID),
        ).rejects.toMatchObject({
            message: ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedGetConversationById).toHaveBeenCalledWith(CONVERSATION_ID, WORKSPACE_ID);
        expect(mockedFindAssistantFolderByName).not.toHaveBeenCalled();
        expect(mockedUpdateConversation).not.toHaveBeenCalled();
        expect(mockedUpdateFolderName).not.toHaveBeenCalled();
    });

    it('actualiza solo la conversación y no busca carpeta cuando no viene title', async () => {
        const conversation = buildConversation('Old');
        const updatedConversation = buildUpdatedConversation('Old');

        mockedGetConversationById.mockResolvedValue(conversation);
        mockedUpdateConversation.mockResolvedValue(updatedConversation);

        await updateService(CONVERSATION_ID, {}, WORKSPACE_ID);

        expect(mockedGetConversationById).toHaveBeenCalledWith(CONVERSATION_ID, WORKSPACE_ID);
        expect(mockedFindAssistantFolderByName).not.toHaveBeenCalled();

        expect(mockedUpdateConversation).toHaveBeenCalledWith(CONVERSATION_ID, {});

        expect(mockedUpdateFolderName).not.toHaveBeenCalled();
    });

    it('actualiza la conversación y no renombra carpeta si la carpeta anterior no existe', async () => {
        const conversation = buildConversation('Old');
        const updatedConversation = buildUpdatedConversation('New');

        mockedGetConversationById.mockResolvedValue(conversation);
        mockedFindAssistantFolderByName.mockResolvedValue(null);
        mockedUpdateConversation.mockResolvedValue(updatedConversation);

        await updateService(CONVERSATION_ID, { title: 'New' }, WORKSPACE_ID);

        expect(mockedFindAssistantFolderByName).toHaveBeenCalledWith(
            WORKSPACE_ID,
            'Old - conv-1',
        );

        expect(mockedUpdateConversation).toHaveBeenCalledWith(CONVERSATION_ID, {
            title: 'New',
        });

        expect(mockedUpdateFolderName).not.toHaveBeenCalled();
    });

    it('usa "Conversación" como fallback cuando el título anterior es null', async () => {
        const conversation = buildConversation(null);
        const folder = buildFolder();
        const updatedConversation = buildUpdatedConversation('Nuevo');
        const updatedFolder = buildUpdatedFolder('Nuevo - conv-1');

        mockedGetConversationById.mockResolvedValue(conversation);
        mockedFindAssistantFolderByName.mockResolvedValue(folder);
        mockedUpdateConversation.mockResolvedValue(updatedConversation);
        mockedUpdateFolderName.mockResolvedValue(updatedFolder);

        await updateService(CONVERSATION_ID, { title: 'Nuevo' }, WORKSPACE_ID);

        expect(mockedFindAssistantFolderByName).toHaveBeenCalledWith(
            WORKSPACE_ID,
            'Conversación - conv-1',
        );

        expect(mockedUpdateConversation).toHaveBeenCalledWith(CONVERSATION_ID, {
            title: 'Nuevo',
        });

        expect(mockedUpdateFolderName).toHaveBeenCalledWith(
            FOLDER_ID,
            'Nuevo - conv-1',
        );
    });
});