import prisma from '../../../../../../../config/prisma_client';
import { createFolderWithChecks } from '../../../../../../documents/features/folders/create/data/create.repository';
import { toPrismaModuleFile } from '../../../../../../../infrastructure';
import { MODULES_FILES } from '../../../../../../../types';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../../constants';
import {
    validateConversationBelongsToWorkspace,
    getConversationForFolder,
    markConversationNotDraft,
    resolveAssistantFolderForConversation,
    findAssistantFilesInFolder,
    getConversationMessagesCount,
    findAssistantFolderByName,
    getOrCreateAssistantFolder,
} from '../../data/conversation.repository';

jest.mock('../../../../../../../config/prisma_client', () => ({
    assistant_conversations: {
        findFirst: jest.fn(),
        update: jest.fn(),
    },
    folders: {
        findFirst: jest.fn(),
    },
    files: {
        findMany: jest.fn(),
    },
    assistant_messages: {
        count: jest.fn(),
    },
}));

jest.mock('../../../../../../documents/features/folders/create/data/create.repository', () => ({
    createFolderWithChecks: jest.fn(),
}));

jest.mock('../../../../../../../infrastructure', () => ({
    toPrismaModuleFile: jest.fn(),
}));

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440002';
const FOLDER_ID = '550e8400-e29b-41d4-a716-446655440003';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440004';

type ConversationSelectRow = {
    id: string;
};

type ConversationFolderRow = {
    id: string;
    title: string | null;
    folder_id: string | null;
};

type FolderRow = {
    id: string;
};

type FileRow = {
    id: string;
};

type CreatedFolderRow = {
    id: string;
};

const mockedConversationFindFirst =
    prisma.assistant_conversations.findFirst as unknown as jest.MockedFunction<
        (args: unknown) => Promise<ConversationSelectRow | ConversationFolderRow | null>
    >;

const mockedConversationUpdate =
    prisma.assistant_conversations.update as unknown as jest.MockedFunction<
        (args: unknown) => Promise<unknown>
    >;

const mockedFolderFindFirst = prisma.folders.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<FolderRow | null>
>;

const mockedFilesFindMany = prisma.files.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<FileRow[]>
>;

const mockedMessagesCount = prisma.assistant_messages.count as unknown as jest.MockedFunction<
    (args: unknown) => Promise<number>
>;

const mockedCreateFolderWithChecks = createFolderWithChecks as jest.MockedFunction<
    typeof createFolderWithChecks
>;

const mockedToPrismaModuleFile = toPrismaModuleFile as jest.MockedFunction<
    typeof toPrismaModuleFile
>;

describe('conversation.repository', () => {
    beforeEach(() => {
        jest.resetAllMocks();

        mockedToPrismaModuleFile.mockReturnValue(
            'assistant' as ReturnType<typeof toPrismaModuleFile>,
        );
    });

    describe('validateConversationBelongsToWorkspace', () => {
        it('retorna true cuando la conversación pertenece al workspace', async () => {
            mockedConversationFindFirst.mockResolvedValue({ id: CONVERSATION_ID });

            const result = await validateConversationBelongsToWorkspace(
                CONVERSATION_ID,
                WORKSPACE_ID,
            );

            expect(mockedConversationFindFirst).toHaveBeenCalledWith({
                where: {
                    id: CONVERSATION_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                },
            });
            expect(result).toBe(true);
        });

        it('retorna false cuando la conversación no existe en el workspace', async () => {
            mockedConversationFindFirst.mockResolvedValue(null);

            const result = await validateConversationBelongsToWorkspace(
                CONVERSATION_ID,
                WORKSPACE_ID,
            );

            expect(result).toBe(false);
        });
    });

    describe('getConversationForFolder', () => {
        it('busca conversación con datos mínimos para resolver carpeta', async () => {
            const conversation: ConversationFolderRow = {
                id: CONVERSATION_ID,
                title: 'Consulta laboral',
                folder_id: FOLDER_ID,
            };

            mockedConversationFindFirst.mockResolvedValue(conversation);

            const result = await getConversationForFolder(CONVERSATION_ID, WORKSPACE_ID);

            expect(mockedConversationFindFirst).toHaveBeenCalledWith({
                where: {
                    id: CONVERSATION_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    title: true,
                    folder_id: true,
                },
            });
            expect(result).toEqual(conversation);
        });
    });

    describe('markConversationNotDraft', () => {
        it('marca la conversación como no draft', async () => {
            mockedConversationUpdate.mockResolvedValue({});

            await markConversationNotDraft(CONVERSATION_ID);

            expect(mockedConversationUpdate).toHaveBeenCalledWith({
                where: { id: CONVERSATION_ID },
                data: { is_draft: false },
            });
        });
    });

    describe('resolveAssistantFolderForConversation', () => {
        it('retorna la carpeta existente cuando conversation.folder_id es válido', async () => {
            const conversation: ConversationFolderRow = {
                id: CONVERSATION_ID,
                title: 'Consulta',
                folder_id: FOLDER_ID,
            };

            const folder: FolderRow = {
                id: FOLDER_ID,
            };

            mockedConversationFindFirst.mockResolvedValue(conversation);
            mockedFolderFindFirst.mockResolvedValue(folder);

            const result = await resolveAssistantFolderForConversation(
                CONVERSATION_ID,
                WORKSPACE_ID,
            );

            expect(mockedConversationFindFirst).toHaveBeenCalledWith({
                where: {
                    id: CONVERSATION_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    title: true,
                    folder_id: true,
                },
            });

            expect(mockedFolderFindFirst).toHaveBeenCalledWith({
                where: {
                    id: FOLDER_ID,
                    workspace_id: WORKSPACE_ID,
                    archived: false,
                },
                select: { id: true },
            });

            expect(mockedConversationUpdate).not.toHaveBeenCalled();
            expect(result).toEqual(folder);
        });

        it('crea carpeta y actualiza folder_id cuando la conversación no tiene carpeta', async () => {
            const conversation: ConversationFolderRow = {
                id: CONVERSATION_ID,
                title: 'Consulta laboral',
                folder_id: null,
            };

            const createdFolder: CreatedFolderRow = {
                id: FOLDER_ID,
            };

            mockedConversationFindFirst.mockResolvedValue(conversation);
            mockedFolderFindFirst.mockResolvedValue(null);

            mockedCreateFolderWithChecks.mockResolvedValue(
                createdFolder as Awaited<ReturnType<typeof createFolderWithChecks>>,
            );

            mockedConversationUpdate.mockResolvedValue({});

            const result = await resolveAssistantFolderForConversation(
                CONVERSATION_ID,
                WORKSPACE_ID,
            );

            expect(mockedConversationFindFirst).toHaveBeenCalledWith({
                where: {
                    id: CONVERSATION_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    title: true,
                    folder_id: true,
                },
            });

            expect(mockedFolderFindFirst).toHaveBeenCalledWith({
                where: {
                    workspace_id: WORKSPACE_ID,
                    parent_id: null,
                    name: `Consulta laboral - ${CONVERSATION_ID}`,
                    module: 'assistant',
                    archived: false,
                },
                select: { id: true },
            });

            expect(mockedCreateFolderWithChecks).toHaveBeenCalledWith({
                name: `Consulta laboral - ${CONVERSATION_ID}`,
                workspace_id: WORKSPACE_ID,
                parent_id: null,
                module: MODULES_FILES.ASSISTANT,
            });

            expect(mockedConversationUpdate).toHaveBeenCalledWith({
                where: { id: CONVERSATION_ID },
                data: { folder_id: FOLDER_ID },
            });

            expect(result).toEqual({ id: FOLDER_ID });
        });

        it('usa fallback "Conversación" cuando title es null', async () => {
            const conversation: ConversationFolderRow = {
                id: CONVERSATION_ID,
                title: null,
                folder_id: null,
            };

            mockedConversationFindFirst.mockResolvedValue(conversation);
            mockedFolderFindFirst.mockResolvedValue(null);

            mockedCreateFolderWithChecks.mockResolvedValue({
                id: FOLDER_ID,
            } as Awaited<ReturnType<typeof createFolderWithChecks>>);

            mockedConversationUpdate.mockResolvedValue({});

            const result = await resolveAssistantFolderForConversation(
                CONVERSATION_ID,
                WORKSPACE_ID,
            );

            expect(mockedFolderFindFirst).toHaveBeenCalledWith({
                where: {
                    workspace_id: WORKSPACE_ID,
                    parent_id: null,
                    name: `Conversación - ${CONVERSATION_ID}`,
                    module: 'assistant',
                    archived: false,
                },
                select: { id: true },
            });

            expect(mockedCreateFolderWithChecks).toHaveBeenCalledWith({
                name: `Conversación - ${CONVERSATION_ID}`,
                workspace_id: WORKSPACE_ID,
                parent_id: null,
                module: MODULES_FILES.ASSISTANT,
            });

            expect(mockedConversationUpdate).toHaveBeenCalledWith({
                where: { id: CONVERSATION_ID },
                data: { folder_id: FOLDER_ID },
            });

            expect(result).toEqual({ id: FOLDER_ID });
        });

        it('lanza AppError cuando la conversación no existe', async () => {
            mockedConversationFindFirst.mockResolvedValue(null);

            await expect(
                resolveAssistantFolderForConversation(CONVERSATION_ID, WORKSPACE_ID),
            ).rejects.toMatchObject({
                message: ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND,
                statusCode: HttpStatusCodes.NOT_FOUND.code,
            });

            expect(mockedFolderFindFirst).not.toHaveBeenCalled();
            expect(mockedCreateFolderWithChecks).not.toHaveBeenCalled();
            expect(mockedConversationUpdate).not.toHaveBeenCalled();
        });
    });

    describe('findAssistantFilesInFolder', () => {
        it('retorna lista vacía cuando no hay fileIds', async () => {
            const result = await findAssistantFilesInFolder(WORKSPACE_ID, FOLDER_ID, []);

            expect(result).toEqual([]);
            expect(mockedFilesFindMany).not.toHaveBeenCalled();
        });

        it('busca archivos assistant dentro del folder indicado', async () => {
            const files: FileRow[] = [{ id: FILE_ID }];

            mockedFilesFindMany.mockResolvedValue(files);

            const result = await findAssistantFilesInFolder(WORKSPACE_ID, FOLDER_ID, [FILE_ID]);

            expect(mockedToPrismaModuleFile).toHaveBeenCalledWith(MODULES_FILES.ASSISTANT);
            expect(mockedFilesFindMany).toHaveBeenCalledWith({
                where: {
                    id: { in: [FILE_ID] },
                    workspace_id: WORKSPACE_ID,
                    archived: false,
                    module: 'assistant',
                    file_folders: {
                        some: { folder_id: FOLDER_ID },
                    },
                },
                select: { id: true },
            });
            expect(result).toEqual(files);
        });
    });

    describe('getConversationMessagesCount', () => {
        it('cuenta mensajes por conversation_id', async () => {
            mockedMessagesCount.mockResolvedValue(3);

            const result = await getConversationMessagesCount(CONVERSATION_ID);

            expect(mockedMessagesCount).toHaveBeenCalledWith({
                where: {
                    conversation_id: CONVERSATION_ID,
                },
            });
            expect(result).toBe(3);
        });
    });

    describe('findAssistantFolderByName', () => {
        it('busca carpeta assistant raíz por nombre', async () => {
            const folder: FolderRow = { id: FOLDER_ID };

            mockedFolderFindFirst.mockResolvedValue(folder);

            const result = await findAssistantFolderByName(WORKSPACE_ID, 'Consulta');

            expect(mockedFolderFindFirst).toHaveBeenCalledWith({
                where: {
                    workspace_id: WORKSPACE_ID,
                    parent_id: null,
                    name: 'Consulta',
                    module: 'assistant',
                    archived: false,
                },
                select: { id: true },
            });
            expect(result).toEqual(folder);
        });
    });

    describe('getOrCreateAssistantFolder', () => {
        it('retorna carpeta existente si ya existe', async () => {
            const folder: FolderRow = { id: FOLDER_ID };

            mockedFolderFindFirst.mockResolvedValue(folder);

            const result = await getOrCreateAssistantFolder(WORKSPACE_ID, 'Consulta');

            expect(mockedCreateFolderWithChecks).not.toHaveBeenCalled();
            expect(result).toEqual(folder);
        });

        it('crea carpeta assistant cuando no existe', async () => {
            mockedFolderFindFirst.mockResolvedValue(null);
            mockedCreateFolderWithChecks.mockResolvedValue({
                id: FOLDER_ID,
            } as Awaited<ReturnType<typeof createFolderWithChecks>>);

            const result = await getOrCreateAssistantFolder(WORKSPACE_ID, 'Consulta');

            expect(mockedCreateFolderWithChecks).toHaveBeenCalledWith({
                name: 'Consulta',
                workspace_id: WORKSPACE_ID,
                parent_id: null,
                module: MODULES_FILES.ASSISTANT,
            });
            expect(result).toEqual({ id: FOLDER_ID });
        });
    });
});