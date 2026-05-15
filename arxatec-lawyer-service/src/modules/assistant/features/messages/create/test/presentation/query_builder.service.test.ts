import { ACTOR_TYPE } from '../../../../../../../types';
import {
    ASSISTANT_DEFAULT_CHAT_MODEL,
    ASSISTANT_DEFAULT_CHAT_PROVIDER,
} from '../../../../../../../constants/llm';

import type { CreatePayload } from '../../domain/create.payload';
import type { AssistantQueryPayload } from '../../utils';
import { buildAssistantQueryPayload } from '../../utils';

import {
    buildQuery,
    buildSimpleQuery,
    isFirstMessageInConversation,
} from '../../presentation/query_builder.service';

import {
    getCaseDetails,
    getClientByCase,
    getEventsByCase,
    getNotesByCase,
    getTasksByCase,
    getUserDetails,
} from '../../data/case_context.repository';

import { getConversationMessagesCount } from '../../data/conversation.repository';

jest.mock('../../data/case_context.repository', () => ({
    getCaseDetails: jest.fn(),
    getClientByCase: jest.fn(),
    getEventsByCase: jest.fn(),
    getNotesByCase: jest.fn(),
    getTasksByCase: jest.fn(),
    getUserDetails: jest.fn(),
}));

jest.mock('../../data/conversation.repository', () => ({
    getConversationMessagesCount: jest.fn(),
}));

jest.mock('../../utils', () => ({
    buildAssistantQueryPayload: jest.fn(),
}));

type UserDetailsRow = Awaited<ReturnType<typeof getUserDetails>>[number];
type CaseWithContactRow = Awaited<ReturnType<typeof getClientByCase>>;
type TaskRows = Awaited<ReturnType<typeof getTasksByCase>>;
type NoteRows = Awaited<ReturnType<typeof getNotesByCase>>;
type EventRows = Awaited<ReturnType<typeof getEventsByCase>>;
type CaseDetailRow = Awaited<ReturnType<typeof getCaseDetails>>;

const mockedGetConversationMessagesCount = jest.mocked(getConversationMessagesCount);
const mockedGetUserDetails = jest.mocked(getUserDetails);
const mockedGetClientByCase = jest.mocked(getClientByCase);
const mockedGetTasksByCase = jest.mocked(getTasksByCase);
const mockedGetNotesByCase = jest.mocked(getNotesByCase);
const mockedGetEventsByCase = jest.mocked(getEventsByCase);
const mockedGetCaseDetails = jest.mocked(getCaseDetails);
const mockedBuildAssistantQueryPayload = jest.mocked(buildAssistantQueryPayload);

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';
const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';

const payload: CreatePayload = {
    conversation_id: CONVERSATION_ID,
    case_id: CASE_ID,
    role: ACTOR_TYPE.LAWYER,
    content: 'Consulta legal',
};

function createExpectedAssistantQuery(
    overrides: Partial<AssistantQueryPayload> = {},
): AssistantQueryPayload {
    return {
        question: 'Consulta legal',
        conversation_id: CONVERSATION_ID,
        workspace_id: 'workspace-1',
        lawyer: {
            full_name: '',
            email: '',
            phone: '',
            gender: null,
            speciality: null,
            experience: null,
            biography: null,
            linkedin: null,
            address: null,
        },
        ...overrides,
    };
}

describe('query_builder.service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('isFirstMessageInConversation', () => {
        it('retorna true cuando hay 0 mensajes', async () => {
            mockedGetConversationMessagesCount.mockResolvedValue(0);

            await expect(isFirstMessageInConversation(CONVERSATION_ID)).resolves.toBe(true);

            expect(mockedGetConversationMessagesCount).toHaveBeenCalledWith(CONVERSATION_ID);
        });

        it('retorna true cuando hay 1 mensaje', async () => {
            mockedGetConversationMessagesCount.mockResolvedValue(1);

            await expect(isFirstMessageInConversation(CONVERSATION_ID)).resolves.toBe(true);

            expect(mockedGetConversationMessagesCount).toHaveBeenCalledWith(CONVERSATION_ID);
        });

        it('retorna false cuando hay más de 1 mensaje', async () => {
            mockedGetConversationMessagesCount.mockResolvedValue(2);

            await expect(isFirstMessageInConversation(CONVERSATION_ID)).resolves.toBe(false);

            expect(mockedGetConversationMessagesCount).toHaveBeenCalledWith(CONVERSATION_ID);
        });
    });

    describe('buildSimpleQuery', () => {
        it('construye query simple con provider y model por defecto', () => {
            const result = buildSimpleQuery(payload, 'workspace-1');

            expect(result).toEqual({
                question: 'Consulta legal',
                conversation_id: CONVERSATION_ID,
                workspace_id: 'workspace-1',
                provider: ASSISTANT_DEFAULT_CHAT_PROVIDER,
                model: ASSISTANT_DEFAULT_CHAT_MODEL,
            });
        });
    });

    describe('buildQuery', () => {
        it('construye query con contexto de caso cuando existe case_id', async () => {
            const user: UserDetailsRow = {
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@test.com',
                phone: '999999999',
                user_details: {
                    gender: 'female',
                    specialty: 'labor',
                    experience: 5,
                    biography: 'Bio',
                    linkedin: null,
                    address: null,
                },
            };

            const caseWithContact: CaseWithContactRow = {
                contact: {
                    full_name: 'Cliente Test',
                    email: 'client@test.com',
                    phone: '988888888',
                    dni: '12345678',
                },
            };

            const tasks: TaskRows = [
                {
                    title: null,
                    description: 'Preparar demanda',
                },
            ];

            const notes: NoteRows = [
                {
                    title: null,
                    content: 'Nota del caso',
                },
            ];

            const events: EventRows = [
                {
                    title: 'Audiencia',
                    description: null,
                    start_date: new Date('2026-01-01T10:00:00.000Z'),
                    end_date: new Date('2026-01-01T11:00:00.000Z'),
                    location: null,
                },
            ];

            const caseDetail: CaseDetailRow = {
                title: 'Caso laboral',
                description: 'Descripción',
                urgency: 'high',
                category: 'labor',
                status: 'open',
                reference_code: 'CASE-001',
                created_at: new Date('2026-01-01T00:00:00.000Z'),
            };

            const expectedQuery = createExpectedAssistantQuery({
                case_id: CASE_ID,
            });

            mockedGetUserDetails.mockResolvedValue([user]);
            mockedGetClientByCase.mockResolvedValue(caseWithContact);
            mockedGetTasksByCase.mockResolvedValue(tasks);
            mockedGetNotesByCase.mockResolvedValue(notes);
            mockedGetEventsByCase.mockResolvedValue(events);
            mockedGetCaseDetails.mockResolvedValue(caseDetail);
            mockedBuildAssistantQueryPayload.mockReturnValue(expectedQuery);

            const result = await buildQuery(payload, 'user-1', 'workspace-1');

            expect(mockedGetUserDetails).toHaveBeenCalledWith('user-1');
            expect(mockedGetClientByCase).toHaveBeenCalledWith(CASE_ID);
            expect(mockedGetTasksByCase).toHaveBeenCalledWith(CASE_ID);
            expect(mockedGetNotesByCase).toHaveBeenCalledWith(CASE_ID);
            expect(mockedGetEventsByCase).toHaveBeenCalledWith(CASE_ID);
            expect(mockedGetCaseDetails).toHaveBeenCalledWith(CASE_ID);

            expect(mockedBuildAssistantQueryPayload).toHaveBeenCalledWith({
                data: payload,
                workspaceId: 'workspace-1',
                user,
                caseData: {
                    caseId: CASE_ID,
                    clientByCase: {
                        contact: {
                            full_name: 'Cliente Test',
                            email: 'client@test.com',
                            phone: '988888888',
                            dni: '12345678',
                        },
                    },
                    tasks: [
                        {
                            title: '',
                            description: 'Preparar demanda',
                        },
                    ],
                    notes,
                    events,
                    caseDetail,
                },
            });

            expect(result).toEqual(expectedQuery);
        });

        it('normaliza contacto con strings vacíos cuando sus campos vienen null', async () => {
            const user: UserDetailsRow = {
                first_name: 'Ada',
                last_name: '',
                email: '',
                phone: null,
                user_details: null,
            };

            const caseWithContact: CaseWithContactRow = {
                contact: {
                    full_name: null,
                    email: null,
                    phone: null,
                    dni: null,
                },
            };

            const expectedQuery = createExpectedAssistantQuery({
                case_id: CASE_ID,
            });

            mockedGetUserDetails.mockResolvedValue([user]);
            mockedGetClientByCase.mockResolvedValue(caseWithContact);
            mockedGetTasksByCase.mockResolvedValue([]);
            mockedGetNotesByCase.mockResolvedValue([]);
            mockedGetEventsByCase.mockResolvedValue([]);
            mockedGetCaseDetails.mockResolvedValue(null);
            mockedBuildAssistantQueryPayload.mockReturnValue(expectedQuery);

            const result = await buildQuery(payload, 'user-1', 'workspace-1');

            expect(mockedBuildAssistantQueryPayload).toHaveBeenCalledWith({
                data: payload,
                workspaceId: 'workspace-1',
                user,
                caseData: {
                    caseId: CASE_ID,
                    clientByCase: {
                        contact: {
                            full_name: '',
                            email: '',
                            phone: '',
                            dni: '',
                        },
                    },
                    tasks: [],
                    notes: [],
                    events: [],
                    caseDetail: null,
                },
            });

            expect(result).toEqual(expectedQuery);
        });

        it('construye query sin contexto de caso cuando no existe case_id', async () => {
            const payloadWithoutCase: CreatePayload = {
                conversation_id: CONVERSATION_ID,
                role: ACTOR_TYPE.LAWYER,
                content: 'Consulta general',
            };

            const user: UserDetailsRow = {
                first_name: 'Ada',
                last_name: '',
                email: '',
                phone: null,
                user_details: null,
            };

            const expectedQuery = createExpectedAssistantQuery({
                question: 'Consulta general',
            });

            mockedGetUserDetails.mockResolvedValue([user]);
            mockedBuildAssistantQueryPayload.mockReturnValue(expectedQuery);

            const result = await buildQuery(payloadWithoutCase, 'user-1', 'workspace-1');

            expect(mockedGetUserDetails).toHaveBeenCalledWith('user-1');

            expect(mockedBuildAssistantQueryPayload).toHaveBeenCalledWith({
                data: payloadWithoutCase,
                workspaceId: 'workspace-1',
                user,
            });

            expect(mockedGetClientByCase).not.toHaveBeenCalled();
            expect(mockedGetTasksByCase).not.toHaveBeenCalled();
            expect(mockedGetNotesByCase).not.toHaveBeenCalled();
            expect(mockedGetEventsByCase).not.toHaveBeenCalled();
            expect(mockedGetCaseDetails).not.toHaveBeenCalled();

            expect(result).toEqual(expectedQuery);
        });
    });
});