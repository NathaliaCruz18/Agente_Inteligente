import type { Express, Response } from 'express';

import { createService } from '../../presentation/create.service';
import { validateConversationBelongsToWorkspace } from '../../data/conversation.repository';
import { handleMessageWithFiles } from '../../presentation/file_upload.service';
import { saveMessageUser } from '../../presentation/message_ingest.service';
import { streamAssistantQueryAndSave } from '../../presentation/sse_stream.service';
import { sseEvent } from '../../../../../../../utils';
import { ACTOR_TYPE, type PlanSnapshot } from '../../../../../../../types';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../../constants';
import type { CreatePayload } from '../../domain/create.payload';

jest.mock('../../data/conversation.repository', () => ({
    validateConversationBelongsToWorkspace: jest.fn(),
}));

jest.mock('../../presentation/file_upload.service', () => ({
    handleMessageWithFiles: jest.fn(),
}));

jest.mock('../../presentation/message_ingest.service', () => ({
    saveMessageUser: jest.fn(),
}));

jest.mock('../../presentation/sse_stream.service', () => ({
    streamAssistantQueryAndSave: jest.fn(),
}));

jest.mock('../../../../../../../utils', () => ({
    sseEvent: jest.fn(),
    buildHttpResponse: jest.fn((status, description, _path, _data, meta) => ({
        status,
        description,
        ...(meta !== undefined && { meta }),
    })),
    AppError: class AppError extends Error {
        statusCode: number;
        meta?: { code: string };

        constructor(message: string, statusCode: number, meta?: { code: string }) {
            super(message);
            this.statusCode = statusCode;
            this.meta = meta;
        }
    },
}));

const mockedValidateConversationBelongsToWorkspace =
    validateConversationBelongsToWorkspace as jest.MockedFunction<
        typeof validateConversationBelongsToWorkspace
    >;

const mockedHandleMessageWithFiles = handleMessageWithFiles as jest.MockedFunction<
    typeof handleMessageWithFiles
>;

const mockedSaveMessageUser = saveMessageUser as jest.MockedFunction<typeof saveMessageUser>;

const mockedStreamAssistantQueryAndSave =
    streamAssistantQueryAndSave as jest.MockedFunction<typeof streamAssistantQueryAndSave>;

const mockedSseEvent = sseEvent as jest.MockedFunction<typeof sseEvent>;

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';

const payload: CreatePayload = {
    conversation_id: CONVERSATION_ID,
    role: ACTOR_TYPE.LAWYER,
    content: 'Hola assistant',
};

function createPlan(): PlanSnapshot {
    return {
        id: 'plan-1',
        code: 'basic',
        name: 'Basic',
        active: true,
        max_users: 1,
        cases_limit: 2,
        storage_limit: BigInt(1024),
        credits_limit: 10,
        word_addin: false,
        provider_product_id: 'provider-product-1',
        subscription_status: 'active',
        current_period_end: new Date('2026-12-31T23:59:59.000Z'),
        cancel_at_period_end: false,
    };
}

function createMockResponse(overrides: Partial<Response> = {}): Response {
    return {
        headersSent: false,
        writableEnded: false,
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
        write: jest.fn(),
        end: jest.fn(),
        ...overrides,
    } as unknown as Response;
}

function createMockFile(): Express.Multer.File {
    return {
        fieldname: 'files',
        originalname: 'test.pdf',
        encoding: '7bit',
        mimetype: 'application/pdf',
        size: 100,
        buffer: Buffer.from('test'),
        destination: '',
        filename: '',
        path: '',
        stream: undefined as unknown as Express.Multer.File['stream'],
    };
}

describe('createService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('usa flujo normal cuando no hay archivos ni existing_file_ids', async () => {
        const res = createMockResponse();
        const plan = createPlan();

        mockedValidateConversationBelongsToWorkspace.mockResolvedValue(true);
        mockedSaveMessageUser.mockResolvedValue(undefined);
        mockedStreamAssistantQueryAndSave.mockResolvedValue(undefined);

        await createService(payload, 'user-1', 'workspace-1', res, [], plan);

        expect(mockedValidateConversationBelongsToWorkspace).toHaveBeenCalledWith(
            CONVERSATION_ID,
            'workspace-1',
        );
        expect(mockedSaveMessageUser).toHaveBeenCalledWith(payload, 'workspace-1');
        expect(mockedStreamAssistantQueryAndSave).toHaveBeenCalledWith(
            payload,
            'user-1',
            'workspace-1',
            res,
            plan,
        );
        expect(mockedHandleMessageWithFiles).not.toHaveBeenCalled();
    });

    it('usa flujo con archivos cuando recibe files', async () => {
        const res = createMockResponse();
        const plan = createPlan();
        const files = [createMockFile()];

        mockedValidateConversationBelongsToWorkspace.mockResolvedValue(true);
        mockedHandleMessageWithFiles.mockResolvedValue(undefined);

        await createService(payload, 'user-1', 'workspace-1', res, files, plan);

        expect(mockedHandleMessageWithFiles).toHaveBeenCalledWith(
            payload,
            files,
            'user-1',
            'workspace-1',
            res,
            plan,
            [],
        );
        expect(mockedSaveMessageUser).not.toHaveBeenCalled();
        expect(mockedStreamAssistantQueryAndSave).not.toHaveBeenCalled();
    });

    it('usa flujo con archivos cuando recibe existing_file_ids', async () => {
        const res = createMockResponse();
        const plan = createPlan();

        const payloadWithExistingFiles: CreatePayload = {
            ...payload,
            existing_file_ids: [
                '550e8400-e29b-41d4-a716-446655440001',
                '550e8400-e29b-41d4-a716-446655440001',
            ],
        };

        mockedValidateConversationBelongsToWorkspace.mockResolvedValue(true);
        mockedHandleMessageWithFiles.mockResolvedValue(undefined);

        await createService(payloadWithExistingFiles, 'user-1', 'workspace-1', res, [], plan);

        expect(mockedHandleMessageWithFiles).toHaveBeenCalledWith(
            payloadWithExistingFiles,
            [],
            'user-1',
            'workspace-1',
            res,
            plan,
            ['550e8400-e29b-41d4-a716-446655440001'],
        );
    });

    it('responde 403 con JSON si falta el plan', async () => {
        const res = createMockResponse();

        await createService(payload, 'user-1', 'workspace-1', res, [], undefined);

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.FORBIDDEN.code);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            status: HttpStatusCodes.FORBIDDEN.code,
            description: 'Plan context required.',
        }));
        expect(mockedValidateConversationBelongsToWorkspace).not.toHaveBeenCalled();
    });

    it('responde 404 con JSON si la conversación no pertenece al workspace', async () => {
        const res = createMockResponse();

        mockedValidateConversationBelongsToWorkspace.mockResolvedValue(false);

        await createService(payload, 'user-1', 'workspace-1', res, [], createPlan());

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.NOT_FOUND.code);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            status: HttpStatusCodes.NOT_FOUND.code,
            description: ASSISTANT_MESSAGES.CONVERSATION_NOT_FOUND,
        }));
        expect(mockedSaveMessageUser).not.toHaveBeenCalled();
        expect(mockedStreamAssistantQueryAndSave).not.toHaveBeenCalled();
    });

    it('escribe evento SSE de error si los headers ya fueron enviados', async () => {
        const res = createMockResponse({
            headersSent: true,
            writableEnded: false,
        });

        mockedValidateConversationBelongsToWorkspace.mockResolvedValue(true);
        mockedSaveMessageUser.mockRejectedValue(new Error('save failed'));
        mockedSseEvent.mockReturnValue('event: error\ndata: save failed\n\n');

        await createService(payload, 'user-1', 'workspace-1', res, [], createPlan());

        expect(mockedSseEvent).toHaveBeenCalledWith('error', 'save failed');
        expect(res.write).toHaveBeenCalledWith('event: error\ndata: save failed\n\n');
        expect(res.end).toHaveBeenCalled();
    });
});