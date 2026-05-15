import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { getController } from '../presentation/get.controller';
import { getService } from '../presentation/get.service';

jest.mock('../presentation/get.service', () => ({
    getService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    getAuthenticatedUser: jest.fn(),
    buildHttpResponse: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedGetService = getService as jest.MockedFunction<typeof getService>;

const mockedGetAuthenticatedUser = getAuthenticatedUser as jest.MockedFunction<
    typeof getAuthenticatedUser
>;

const mockedGetWorkspaceAccess = getWorkspaceAccess as jest.MockedFunction<
    typeof getWorkspaceAccess
>;

const mockedBuildHttpResponse = buildHttpResponse as jest.MockedFunction<
    typeof buildHttpResponse
>;

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type GetConversation = Awaited<ReturnType<typeof getService>>;
type GetHttpResponse = ReturnType<typeof buildHttpResponse<GetConversation>>;

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';
const USER_ID = '11111111-1111-4111-8111-111111111111';
const WORKSPACE_ID = 'ws-1';
const PATH = `/assistant/conversations/${CONVERSATION_ID}`;

function createMockResponse(): Response {
    const response = {
        status: jest.fn(),
        json: jest.fn(),
    };

    response.status.mockReturnValue(response);
    response.json.mockReturnValue(response);

    return response as unknown as Response;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        params: { id: CONVERSATION_ID },
        path: PATH,
        ...overrides,
    } as Request;
}

function buildAuthenticatedUser(): AuthenticatedUser {
    return {
        id: USER_ID,
        email: 'user@test.com',
    };
}

function buildWorkspace(): WorkspaceAccess {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace test',
        role: 'admin',
    } as WorkspaceAccess;
}

function buildConversation(): GetConversation {
    return {
        id: CONVERSATION_ID,
        title: 'Conversación',
        is_draft: false,
        folder_id: 'folder-1',
        created_at: '2023-01-01T00:00:00.000Z',
        updated_at: '2023-01-02T00:00:00.000Z',
    };
}

describe('getController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('obtiene usuario y workspace, valida params, llama a getService y retorna 200 con data', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const authenticatedUser = buildAuthenticatedUser();
        const workspace = buildWorkspace();
        const conversation = buildConversation();

        const httpResponse: GetHttpResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: ASSISTANT_MESSAGES.CONVERSATION_GET_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: PATH,
            data: conversation,
        };

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedGetService.mockResolvedValue(conversation);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetService).toHaveBeenCalledWith(
            CONVERSATION_ID,
            WORKSPACE_ID,
            USER_ID,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            ASSISTANT_MESSAGES.CONVERSATION_GET_SUCCESSFULLY,
            PATH,
            conversation,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('lanza ZodError cuando el id no es UUID después de resolver auth y workspace', async () => {
        const req = createMockRequest({
            params: { id: 'conv-1' },
            path: '/assistant/conversations/conv-1',
        });
        const res = createMockResponse();

        const authenticatedUser = buildAuthenticatedUser();
        const workspace = buildWorkspace();

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);

        await expect(getController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedGetService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando getService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const authenticatedUser = buildAuthenticatedUser();
        const workspace = buildWorkspace();

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedGetService.mockRejectedValue(new Error('service failed'));

        await expect(getController(req, res)).rejects.toThrow('service failed');

        expect(mockedGetService).toHaveBeenCalledWith(
            CONVERSATION_ID,
            WORKSPACE_ID,
            USER_ID,
        );

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});