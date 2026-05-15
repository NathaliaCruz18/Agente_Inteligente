import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { createController } from '../presentation/create.controller';
import { createService } from '../presentation/create.service';

jest.mock('../presentation/create.service', () => ({
    createService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedCreateService = jest.mocked(createService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type CreatedConversation = Awaited<ReturnType<typeof createService>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse<CreatedConversation>>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440002';

function createMockResponse(): Response {
    const response = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
    };

    return response as unknown as Response;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    const request = {
        body: {},
        path: '/assistant/conversations',
        ...overrides,
    };

    return request as Request;
}

function buildAuthenticatedUserMock(): AuthenticatedUser {
    return {
        id: USER_ID,
        email: 'user@test.com',
    };
}

function buildWorkspaceAccessMock(): WorkspaceAccess {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace test',
        role: 'admin',
    } as WorkspaceAccess;
}

function buildConversationMock(
    overrides: Partial<CreatedConversation> = {},
): CreatedConversation {
    return {
        id: CONVERSATION_ID,
        title: 'Nueva conversación',
        is_draft: true,
        folder_id: null,
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        updated_at: new Date('2026-01-01T00:00:00.000Z'),
        workspace_id: WORKSPACE_ID,
        ...overrides,
    };
}

function buildHttpResponseMock(data: CreatedConversation): BuiltResponse {
    return {
        status: HttpStatusCodes.CREATED.code,
        message: HttpStatusCodes.CREATED.message,
        description: ASSISTANT_MESSAGES.CONVERSATION_CREATED_SUCCESSFULLY,
        timestamp: '2026-01-01T00:00:00.000Z',
        path: '/assistant/conversations',
        data,
    };
}

describe('createController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('llama a createService y retorna respuesta 201 con buildHttpResponse', async () => {
        const req = createMockRequest({
            body: { title: 'Nueva conversación' },
        });
        const res = createMockResponse();

        const mockAuthenticatedUser = buildAuthenticatedUserMock();
        const mockWorkspace = buildWorkspaceAccessMock();
        const mockConversation = buildConversationMock();
        const mockResponse = buildHttpResponseMock(mockConversation);

        mockedGetAuthenticatedUser.mockResolvedValue(mockAuthenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(mockWorkspace);
        mockedCreateService.mockResolvedValue(mockConversation);
        mockedBuildHttpResponse.mockReturnValue(mockResponse);

        const result = await createController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedCreateService).toHaveBeenCalledTimes(1);
        expect(mockedCreateService).toHaveBeenCalledWith(
            { title: 'Nueva conversación' },
            WORKSPACE_ID,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.CREATED.code,
            ASSISTANT_MESSAGES.CONVERSATION_CREATED_SUCCESSFULLY,
            '/assistant/conversations',
            mockConversation,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(mockResponse);

        expect(result).toBe(res);
    });

    it('permite crear una conversación sin title y envía body vacío al service', async () => {
        const req = createMockRequest({
            body: {},
        });
        const res = createMockResponse();

        const mockAuthenticatedUser = buildAuthenticatedUserMock();
        const mockWorkspace = buildWorkspaceAccessMock();
        const mockConversation = buildConversationMock({
            title: null,
        });
        const mockResponse = buildHttpResponseMock(mockConversation);

        mockedGetAuthenticatedUser.mockResolvedValue(mockAuthenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(mockWorkspace);
        mockedCreateService.mockResolvedValue(mockConversation);
        mockedBuildHttpResponse.mockReturnValue(mockResponse);

        const result = await createController(req, res);

        expect(mockedCreateService).toHaveBeenCalledTimes(1);
        expect(mockedCreateService).toHaveBeenCalledWith({}, WORKSPACE_ID);

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);
        expect(res.json).toHaveBeenCalledWith(mockResponse);
        expect(result).toBe(res);
    });

    it('lanza ZodError cuando el body es inválido', async () => {
        const req = createMockRequest({
            body: { title: 123 },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(createController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedCreateService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando createService falla', async () => {
        const req = createMockRequest({
            body: { title: 'Nueva conversación' },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedCreateService.mockRejectedValue(new Error('service failed'));

        await expect(createController(req, res)).rejects.toThrow('service failed');

        expect(mockedCreateService).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});