import prisma from '../../../../../../../config/prisma_client';
import { ACTOR_TYPE, type ActorType } from '../../../../../../../types'; 
import {
    createAssistantMessage,
    createAssistantMessageFiles,
    createAssistantMessageReferences,
    saveTranscription,
    getFilesMetaByIds,
    type AssistantMessageReferenceInput,
} from '../../data/message.repository';
import type { CreatePayload } from '../../domain/create.payload';

jest.mock('../../../../../../../config/prisma_client', () => ({
    assistant_messages: {
        create: jest.fn(),
    },
    assistant_message_files: {
        createMany: jest.fn(),
    },
    assistant_message_references: {
        createMany: jest.fn(),
    },
    files_transcription: {
        create: jest.fn(),
    },
    files: {
        findMany: jest.fn(),
    },
}));

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';
const MESSAGE_ID = '550e8400-e29b-41d4-a716-446655440001';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440002';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440003';

type AssistantMessageRow = {
    id: string;
    conversation_id: string;
    role: ActorType;
    content: string;
};

type FileMetaRow = {
    id: string;
    name: string;
    mime_type: string;
    key: string;
};

const mockedAssistantMessageCreate =
    prisma.assistant_messages.create as unknown as jest.MockedFunction<
        (args: unknown) => Promise<AssistantMessageRow>
    >;

const mockedMessageFilesCreateMany =
    prisma.assistant_message_files.createMany as unknown as jest.MockedFunction<
        (args: unknown) => Promise<unknown>
    >;

const mockedReferencesCreateMany =
    prisma.assistant_message_references.createMany as unknown as jest.MockedFunction<
        (args: unknown) => Promise<unknown>
    >;

const mockedSaveTranscription =
    prisma.files_transcription.create as unknown as jest.MockedFunction<
        (args: unknown) => Promise<unknown>
    >;

const mockedFilesFindMany = prisma.files.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<FileMetaRow[]>
>;

describe('message.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createAssistantMessage', () => {
        it('crea un mensaje de assistant con conversation_id, role y content', async () => {
            const payload: CreatePayload = {
                conversation_id: CONVERSATION_ID,
                role: ACTOR_TYPE.LAWYER,
                content: 'Hola assistant',
            };

            const created: AssistantMessageRow = {
                id: MESSAGE_ID,
                conversation_id: CONVERSATION_ID,
                role: ACTOR_TYPE.LAWYER,
                content: 'Hola assistant',
            };

            mockedAssistantMessageCreate.mockResolvedValue(created);

            const result = await createAssistantMessage(payload);

            expect(mockedAssistantMessageCreate).toHaveBeenCalledWith({
                data: {
                    conversation_id: CONVERSATION_ID,
                    role: ACTOR_TYPE.LAWYER,
                    content: 'Hola assistant',
                },
            });
            expect(result).toEqual(created);
        });
    });

    describe('createAssistantMessageFiles', () => {
        it('no ejecuta createMany cuando fileIds está vacío', async () => {
            await createAssistantMessageFiles(MESSAGE_ID, []);

            expect(mockedMessageFilesCreateMany).not.toHaveBeenCalled();
        });

        it('crea relaciones entre mensaje y archivos con skipDuplicates', async () => {
            mockedMessageFilesCreateMany.mockResolvedValue({});

            await createAssistantMessageFiles(MESSAGE_ID, [FILE_ID]);

            expect(mockedMessageFilesCreateMany).toHaveBeenCalledWith({
                data: [
                    {
                        message_id: MESSAGE_ID,
                        file_id: FILE_ID,
                    },
                ],
                skipDuplicates: true,
            });
        });
    });

    describe('createAssistantMessageReferences', () => {
        it('no ejecuta createMany cuando no hay referencias válidas', async () => {
            const references: AssistantMessageReferenceInput[] = [
                { file_key: null, title_reference: null },
                { file_key: '', title_reference: '' },
            ];

            await createAssistantMessageReferences(MESSAGE_ID, references);

            expect(mockedReferencesCreateMany).not.toHaveBeenCalled();
        });

        it('filtra referencias vacías y crea referencias válidas con sort_order', async () => {
            const references: AssistantMessageReferenceInput[] = [
                { file_key: null, title_reference: null },
                { file_key: 'files/doc-1.pdf', title_reference: null },
                { file_key: null, title_reference: 'Constitución Política del Perú' },
                { file_key: '', title_reference: '' },
            ];

            mockedReferencesCreateMany.mockResolvedValue({});

            await createAssistantMessageReferences(MESSAGE_ID, references);

            expect(mockedReferencesCreateMany).toHaveBeenCalledWith({
                data: [
                    {
                        message_id: MESSAGE_ID,
                        sort_order: 0,
                        file_key: 'files/doc-1.pdf',
                        title_reference: null,
                    },
                    {
                        message_id: MESSAGE_ID,
                        sort_order: 1,
                        file_key: null,
                        title_reference: 'Constitución Política del Perú',
                    },
                ],
            });
        });
    });

    describe('saveTranscription', () => {
        it('guarda transcripción del archivo', async () => {
            mockedSaveTranscription.mockResolvedValue({});

            await saveTranscription(FILE_ID, 'Contenido transcrito');

            expect(mockedSaveTranscription).toHaveBeenCalledWith({
                data: {
                    file_id: FILE_ID,
                    content: 'Contenido transcrito',
                },
            });
        });
    });

    describe('getFilesMetaByIds', () => {
        it('retorna lista vacía cuando fileIds está vacío', async () => {
            const result = await getFilesMetaByIds([], WORKSPACE_ID);

            expect(result).toEqual([]);
            expect(mockedFilesFindMany).not.toHaveBeenCalled();
        });

        it('busca metadata de archivos activos por workspace', async () => {
            const files: FileMetaRow[] = [
                {
                    id: FILE_ID,
                    name: 'documento.pdf',
                    mime_type: 'application/pdf',
                    key: 'files/documento.pdf',
                },
            ];

            mockedFilesFindMany.mockResolvedValue(files);

            const result = await getFilesMetaByIds([FILE_ID], WORKSPACE_ID);

            expect(mockedFilesFindMany).toHaveBeenCalledWith({
                where: {
                    id: { in: [FILE_ID] },
                    workspace_id: WORKSPACE_ID,
                    archived: false,
                },
                select: {
                    id: true,
                    name: true,
                    mime_type: true,
                    key: true,
                },
            });
            expect(result).toEqual(files);
        });
    });
});