import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { toUserTimezoneISO } from '../../../../../../utils/date';

import { getListService } from '../presentation/get_list.service';

import {
    findConversationById,
    findTimezoneByUserId,
    getAssistantMessages,
} from '../data/get_list.repository';

import type { AssistantMessageWithFiles } from '../domain/get_list.types';

jest.mock('../data/get_list.repository', () => ({
    getAssistantMessages: jest.fn(),
    findTimezoneByUserId: jest.fn(),
    findConversationById: jest.fn(),
}));

jest.mock('../../../../../../utils/date', () => ({
    toUserTimezoneISO: jest.fn(),
}));

const mockedFindConversationById = jest.mocked(findConversationById);
const mockedFindTimezoneByUserId = jest.mocked(findTimezoneByUserId);
const mockedGetAssistantMessages = jest.mocked(getAssistantMessages);
const mockedToUserTimezoneISO = jest.mocked(toUserTimezoneISO);

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const USER_ID = '550e8400-e29b-41d4-a716-446655440002';

describe('getListService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lanza AppError si la conversación no pertenece al workspace', async () => {
        mockedFindConversationById.mockResolvedValue(null);
        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });

        await expect(
            getListService(CONVERSATION_ID, WORKSPACE_ID, USER_ID),
        ).rejects.toMatchObject({
            message: ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindConversationById).toHaveBeenCalledWith(
            CONVERSATION_ID,
            WORKSPACE_ID,
        );

        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith(USER_ID);
        expect(mockedGetAssistantMessages).not.toHaveBeenCalled();
    });

    it('retorna mensajes con fechas convertidas a la zona horaria del usuario', async () => {
        const createdAt = new Date('2026-01-01T10:00:00.000Z');
        const addedAt = new Date('2026-01-01T10:05:00.000Z');
        const referenceCreatedAt = new Date('2026-01-01T10:10:00.000Z');

        const messages: AssistantMessageWithFiles[] = [
            {
                id: 'message-1',
                conversation_id: CONVERSATION_ID,
                role: 'lawyer',
                content: 'Hola',
                created_at: createdAt,
                message_files: [
                    {
                        id: 'message-file-1',
                        file_id: 'file-1',
                        added_at: addedAt,
                        file: {
                            id: 'file-1',
                            name: 'document.pdf',
                            key: 'private/document.pdf',
                            mime_type: 'application/pdf',
                            size: 1024,
                        },
                    },
                ],
                message_references: [
                    {
                        id: 'reference-1',
                        message_id: 'message-1',
                        sort_order: 0,
                        file_key: 'legal/code.pdf',
                        title_reference: 'Código Civil',
                        created_at: referenceCreatedAt,
                    },
                ],
            },
        ];

        mockedFindConversationById.mockResolvedValue({
            id: CONVERSATION_ID,
        });

        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });

        mockedGetAssistantMessages.mockResolvedValue(messages);

        mockedToUserTimezoneISO.mockImplementation(
            (date: Date, timezone: string | null | undefined) => {
                return `${date.toISOString()}|${timezone ?? 'no-tz'}`;
            },
        );

        const result = await getListService(CONVERSATION_ID, WORKSPACE_ID, USER_ID);

        expect(mockedFindConversationById).toHaveBeenCalledWith(
            CONVERSATION_ID,
            WORKSPACE_ID,
        );

        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith(USER_ID);
        expect(mockedGetAssistantMessages).toHaveBeenCalledWith(CONVERSATION_ID);

        expect(result).toEqual([
            {
                id: 'message-1',
                conversation_id: CONVERSATION_ID,
                role: 'lawyer',
                content: 'Hola',
                created_at: '2026-01-01T10:00:00.000Z|America/Lima',
                message_files: [
                    {
                        id: 'message-file-1',
                        file_id: 'file-1',
                        added_at: '2026-01-01T10:05:00.000Z|America/Lima',
                        file: {
                            id: 'file-1',
                            name: 'document.pdf',
                            key: 'private/document.pdf',
                            mime_type: 'application/pdf',
                            size: 1024,
                        },
                    },
                ],
                message_references: [
                    {
                        id: 'reference-1',
                        sort_order: 0,
                        file_key: 'legal/code.pdf',
                        title_reference: 'Código Civil',
                        created_at: '2026-01-01T10:10:00.000Z|America/Lima',
                    },
                ],
            },
        ]);
    });

    it('usa timezone undefined cuando el usuario no tiene preferencias', async () => {
        const createdAt = new Date('2026-01-01T10:00:00.000Z');

        const messages: AssistantMessageWithFiles[] = [
            {
                id: 'message-1',
                conversation_id: CONVERSATION_ID,
                role: 'assistant',
                content: 'Respuesta',
                created_at: createdAt,
            },
        ];

        mockedFindConversationById.mockResolvedValue({
            id: CONVERSATION_ID,
        });

        mockedFindTimezoneByUserId.mockResolvedValue(null);
        mockedGetAssistantMessages.mockResolvedValue(messages);

        mockedToUserTimezoneISO.mockImplementation(
            (date: Date, timezone: string | null | undefined) => {
                return `${date.toISOString()}|${timezone ?? 'no-tz'}`;
            },
        );

        const result = await getListService(CONVERSATION_ID, WORKSPACE_ID, USER_ID);

        expect(result).toEqual([
            {
                id: 'message-1',
                conversation_id: CONVERSATION_ID,
                role: 'assistant',
                content: 'Respuesta',
                created_at: '2026-01-01T10:00:00.000Z|no-tz',
                message_files: undefined,
                message_references: undefined,
            },
        ]);
    });
});