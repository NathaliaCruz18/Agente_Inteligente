import axios from 'axios';

import { logger } from '../../../../../../config';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { deleteFile } from '../../../../../../infrastructure';
import { axiosAssistantInstance } from '../../../../../../interceptors';
import {
    deleteConversationRecord,
    findAssistantConversationFilesForDeletion,
    findConversation,
    findFileAssetKeysByFileIds,
} from '../data/delete.repository';
import { deleteService } from '../presentation/delete.service';

jest.mock('axios', () => ({
    isAxiosError: jest.fn(),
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

jest.mock('../../../../../../config', () => ({
    logger: {
        error: jest.fn(),
        warn: jest.fn(),
    },
}));

jest.mock('../../../../../../infrastructure', () => ({
    deleteFile: jest.fn(),
}));

jest.mock('../../../../../../interceptors', () => ({
    axiosAssistantInstance: {
        delete: jest.fn(),
    },
}));

jest.mock('../data/delete.repository', () => ({
    findConversation: jest.fn(),
    deleteConversationRecord: jest.fn(),
    findAssistantConversationFilesForDeletion: jest.fn(),
    findFileAssetKeysByFileIds: jest.fn(),
}));

const mockedAxiosIsAxiosError = axios.isAxiosError as jest.MockedFunction<
    typeof axios.isAxiosError
>;

const mockedFindConversation = findConversation as jest.MockedFunction<
    typeof findConversation
>;

const mockedDeleteConversationRecord =
    deleteConversationRecord as jest.MockedFunction<typeof deleteConversationRecord>;

const mockedFindAssistantConversationFilesForDeletion =
    findAssistantConversationFilesForDeletion as jest.MockedFunction<
        typeof findAssistantConversationFilesForDeletion
    >;

const mockedFindFileAssetKeysByFileIds =
    findFileAssetKeysByFileIds as jest.MockedFunction<typeof findFileAssetKeysByFileIds>;

const mockedDeleteFile = deleteFile as jest.MockedFunction<typeof deleteFile>;

const mockedAxiosAssistantDelete = axiosAssistantInstance.delete as jest.MockedFunction<
    typeof axiosAssistantInstance.delete
>;

const mockedLoggerError = logger.error as jest.MockedFunction<typeof logger.error>;
const mockedLoggerWarn = logger.warn as jest.MockedFunction<typeof logger.warn>;

type ConversationResult = NonNullable<Awaited<ReturnType<typeof findConversation>>>;
type FilesToDeleteResult = Awaited<
    ReturnType<typeof findAssistantConversationFilesForDeletion>
>;
type AssetKeysResult = Awaited<ReturnType<typeof findFileAssetKeysByFileIds>>;
type AxiosDeleteResult = Awaited<ReturnType<typeof axiosAssistantInstance.delete>>;
type DeleteFileResult = Awaited<ReturnType<typeof deleteFile>>;
const WORKSPACE_ID = 'ws-1';
const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';
const FOLDER_ID = 'folder-1';

function buildConversation(folderId: string | null): ConversationResult {
    return {
        id: CONVERSATION_ID,
        workspace_id: WORKSPACE_ID,
        folder_id: folderId,
    };
}

function buildFilesToDelete(): FilesToDeleteResult {
    return [
        {
            id: 'file-1',
            key: 'assistant/file-1.pdf',
            size: 1500,
        },
        {
            id: 'file-2',
            key: 'assistant/file-2.pdf',
            size: null,
        },
    ];
}

function setupSuccessfulRepositoryMocks(folderId: string | null): FilesToDeleteResult {
    const filesToDelete = buildFilesToDelete();
    const assetKeys: AssetKeysResult = ['assets/file-1-page-1.png', 'assets/file-2-page-1.png'];

    const deleteFileResult: DeleteFileResult = {
        $metadata: {},
    };

    mockedFindConversation.mockResolvedValue(buildConversation(folderId));
    mockedFindAssistantConversationFilesForDeletion.mockResolvedValue(filesToDelete);
    mockedFindFileAssetKeysByFileIds.mockResolvedValue(assetKeys);

    mockedDeleteFile.mockResolvedValue(deleteFileResult);

    mockedDeleteConversationRecord.mockImplementation(async () => {
        return;
    });

    return filesToDelete;
}

describe('deleteService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockedAxiosIsAxiosError.mockReturnValue(false);
    });

    it('elimina archivos, vectores y registro de conversación cuando existe folder_id', async () => {
        const filesToDelete = setupSuccessfulRepositoryMocks(FOLDER_ID);
        const axiosDeleteSuccess = {} as AxiosDeleteResult;

        mockedAxiosAssistantDelete.mockResolvedValue(axiosDeleteSuccess);

        await deleteService(CONVERSATION_ID, WORKSPACE_ID);

        expect(mockedFindConversation).toHaveBeenCalledWith(CONVERSATION_ID, WORKSPACE_ID);

        expect(mockedFindAssistantConversationFilesForDeletion).toHaveBeenCalledWith(
            CONVERSATION_ID,
            WORKSPACE_ID,
            FOLDER_ID,
        );

        expect(mockedFindFileAssetKeysByFileIds).toHaveBeenCalledWith(['file-1', 'file-2']);

        expect(mockedDeleteFile).toHaveBeenNthCalledWith(1, 'assistant/file-1.pdf');
        expect(mockedDeleteFile).toHaveBeenNthCalledWith(2, 'assistant/file-2.pdf');
        expect(mockedDeleteFile).toHaveBeenNthCalledWith(3, 'assets/file-1-page-1.png');
        expect(mockedDeleteFile).toHaveBeenNthCalledWith(4, 'assets/file-2-page-1.png');

        expect(mockedAxiosAssistantDelete).toHaveBeenNthCalledWith(1, '/messages/batch', {
            data: {
                conversation_id: CONVERSATION_ID,
                workspace_id: WORKSPACE_ID,
            },
        });

        expect(mockedAxiosAssistantDelete).toHaveBeenNthCalledWith(2, '/file-messages/batch', {
            data: {
                conversation_id: CONVERSATION_ID,
                workspace_id: WORKSPACE_ID,
            },
        });

        expect(mockedAxiosAssistantDelete).toHaveBeenNthCalledWith(3, '/files', {
            data: {
                folder_id: FOLDER_ID,
                workspace_id: WORKSPACE_ID,
            },
        });

        expect(mockedDeleteConversationRecord).toHaveBeenCalledWith(
            CONVERSATION_ID,
            WORKSPACE_ID,
            FOLDER_ID,
            filesToDelete,
        );
    });

    it('no llama al endpoint /files cuando la conversación no tiene folder_id', async () => {
        const filesToDelete = setupSuccessfulRepositoryMocks(null);
        const axiosDeleteSuccess = {} as AxiosDeleteResult;

        mockedAxiosAssistantDelete.mockResolvedValue(axiosDeleteSuccess);

        await deleteService(CONVERSATION_ID, WORKSPACE_ID);

        expect(mockedAxiosAssistantDelete).toHaveBeenCalledTimes(2);

        expect(mockedAxiosAssistantDelete).toHaveBeenNthCalledWith(1, '/messages/batch', {
            data: {
                conversation_id: CONVERSATION_ID,
                workspace_id: WORKSPACE_ID,
            },
        });

        expect(mockedAxiosAssistantDelete).toHaveBeenNthCalledWith(2, '/file-messages/batch', {
            data: {
                conversation_id: CONVERSATION_ID,
                workspace_id: WORKSPACE_ID,
            },
        });

        expect(mockedDeleteConversationRecord).toHaveBeenCalledWith(
            CONVERSATION_ID,
            WORKSPACE_ID,
            null,
            filesToDelete,
        );
    });

    it('lanza 404 cuando la conversación no existe', async () => {
        mockedFindConversation.mockResolvedValue(null);

        await expect(deleteService(CONVERSATION_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindAssistantConversationFilesForDeletion).not.toHaveBeenCalled();
        expect(mockedFindFileAssetKeysByFileIds).not.toHaveBeenCalled();
        expect(mockedDeleteFile).not.toHaveBeenCalled();
        expect(mockedAxiosAssistantDelete).not.toHaveBeenCalled();
        expect(mockedDeleteConversationRecord).not.toHaveBeenCalled();
    });

    it('lanza 500 cuando falla la eliminación de archivos en S3', async () => {
        setupSuccessfulRepositoryMocks(null);
        mockedDeleteFile.mockRejectedValueOnce(new Error('s3 failed'));

        await expect(deleteService(CONVERSATION_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: ASSISTANT_MESSAGES.CONVERSATION_DELETE_FAILED,
            statusCode: HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
        });

        expect(mockedLoggerError).toHaveBeenCalled();
        expect(mockedAxiosAssistantDelete).not.toHaveBeenCalled();
        expect(mockedDeleteConversationRecord).not.toHaveBeenCalled();
    });

    it('lanza 500 cuando /messages/batch falla con error axios distinto de 404', async () => {
        setupSuccessfulRepositoryMocks(null);

        mockedAxiosIsAxiosError.mockReturnValue(true);
        mockedAxiosAssistantDelete.mockRejectedValueOnce({
            response: { status: 500 },
        });

        await expect(deleteService(CONVERSATION_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: ASSISTANT_MESSAGES.CONVERSATION_DELETE_FAILED,
            statusCode: HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
        });

        expect(mockedLoggerError).toHaveBeenCalled();
        expect(mockedDeleteConversationRecord).not.toHaveBeenCalled();
    });

    it('continúa cuando /messages/batch responde 404', async () => {
        const filesToDelete = setupSuccessfulRepositoryMocks(null);
        const axiosDeleteSuccess = {} as AxiosDeleteResult;

        mockedAxiosIsAxiosError.mockReturnValue(true);
        mockedAxiosAssistantDelete
            .mockRejectedValueOnce({ response: { status: 404 } })
            .mockResolvedValueOnce(axiosDeleteSuccess);

        await deleteService(CONVERSATION_ID, WORKSPACE_ID);

        expect(mockedLoggerWarn).toHaveBeenCalled();
        expect(mockedDeleteConversationRecord).toHaveBeenCalledWith(
            CONVERSATION_ID,
            WORKSPACE_ID,
            null,
            filesToDelete,
        );
    });

    it('lanza el error original cuando /messages/batch falla con error no axios', async () => {
        setupSuccessfulRepositoryMocks(null);

        mockedAxiosIsAxiosError.mockReturnValue(false);
        mockedAxiosAssistantDelete.mockRejectedValueOnce(new Error('unexpected'));

        await expect(deleteService(CONVERSATION_ID, WORKSPACE_ID)).rejects.toThrow('unexpected');

        expect(mockedLoggerError).toHaveBeenCalled();
        expect(mockedDeleteConversationRecord).not.toHaveBeenCalled();
    });

    it('lanza 500 cuando /file-messages/batch falla con error axios distinto de 404', async () => {
        setupSuccessfulRepositoryMocks(null);

        const axiosDeleteSuccess = {} as AxiosDeleteResult;

        mockedAxiosIsAxiosError.mockReturnValue(true);
        mockedAxiosAssistantDelete
            .mockResolvedValueOnce(axiosDeleteSuccess)
            .mockRejectedValueOnce({ response: { status: 500 } });

        await expect(deleteService(CONVERSATION_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: ASSISTANT_MESSAGES.CONVERSATION_DELETE_FAILED,
            statusCode: HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
        });

        expect(mockedLoggerError).toHaveBeenCalled();
        expect(mockedDeleteConversationRecord).not.toHaveBeenCalled();
    });

    it('continúa cuando /file-messages/batch responde 404', async () => {
        const filesToDelete = setupSuccessfulRepositoryMocks(null);
        const axiosDeleteSuccess = {} as AxiosDeleteResult;

        mockedAxiosIsAxiosError.mockReturnValue(true);
        mockedAxiosAssistantDelete
            .mockResolvedValueOnce(axiosDeleteSuccess)
            .mockRejectedValueOnce({ response: { status: 404 } });

        await deleteService(CONVERSATION_ID, WORKSPACE_ID);

        expect(mockedLoggerWarn).toHaveBeenCalled();
        expect(mockedDeleteConversationRecord).toHaveBeenCalledWith(
            CONVERSATION_ID,
            WORKSPACE_ID,
            null,
            filesToDelete,
        );
    });

    it('lanza el error original cuando /file-messages/batch falla con error no axios', async () => {
        setupSuccessfulRepositoryMocks(null);

        const axiosDeleteSuccess = {} as AxiosDeleteResult;

        mockedAxiosIsAxiosError.mockReturnValue(false);
        mockedAxiosAssistantDelete
            .mockResolvedValueOnce(axiosDeleteSuccess)
            .mockRejectedValueOnce(new Error('unexpected'));

        await expect(deleteService(CONVERSATION_ID, WORKSPACE_ID)).rejects.toThrow('unexpected');

        expect(mockedLoggerError).toHaveBeenCalled();
        expect(mockedDeleteConversationRecord).not.toHaveBeenCalled();
    });

    it('lanza 500 cuando /files falla con error axios distinto de 404', async () => {
        setupSuccessfulRepositoryMocks(FOLDER_ID);

        const axiosDeleteSuccess = {} as AxiosDeleteResult;

        mockedAxiosIsAxiosError.mockReturnValue(true);
        mockedAxiosAssistantDelete
            .mockResolvedValueOnce(axiosDeleteSuccess)
            .mockResolvedValueOnce(axiosDeleteSuccess)
            .mockRejectedValueOnce({ response: { status: 500 } });

        await expect(deleteService(CONVERSATION_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: ASSISTANT_MESSAGES.CONVERSATION_DELETE_FAILED,
            statusCode: HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
        });

        expect(mockedLoggerError).toHaveBeenCalled();
        expect(mockedDeleteConversationRecord).not.toHaveBeenCalled();
    });

    it('continúa cuando /files responde 404', async () => {
        const filesToDelete = setupSuccessfulRepositoryMocks(FOLDER_ID);

        const axiosDeleteSuccess = {} as AxiosDeleteResult;

        mockedAxiosIsAxiosError.mockReturnValue(true);
        mockedAxiosAssistantDelete
            .mockResolvedValueOnce(axiosDeleteSuccess)
            .mockResolvedValueOnce(axiosDeleteSuccess)
            .mockRejectedValueOnce({ response: { status: 404 } });

        await deleteService(CONVERSATION_ID, WORKSPACE_ID);

        expect(mockedLoggerWarn).toHaveBeenCalled();
        expect(mockedDeleteConversationRecord).toHaveBeenCalledWith(
            CONVERSATION_ID,
            WORKSPACE_ID,
            FOLDER_ID,
            filesToDelete,
        );
    });
});