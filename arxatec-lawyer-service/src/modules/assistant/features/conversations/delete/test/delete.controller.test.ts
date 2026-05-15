import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { deleteController } from '../presentation/delete.controller';
import { deleteService } from '../presentation/delete.service';

jest.mock('../presentation/delete.service', () => ({
    deleteService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedDeleteService = deleteService as jest.MockedFunction<typeof deleteService>;
const mockedBuildHttpResponse = buildHttpResponse as jest.MockedFunction<
    typeof buildHttpResponse
>;
const mockedGetAuthenticatedUser = getAuthenticatedUser as jest.MockedFunction<
    typeof getAuthenticatedUser
>;
const mockedGetWorkspaceAccess = getWorkspaceAccess as jest.MockedFunction<
    typeof getWorkspaceAccess
>;

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type DeleteHttpResponse = ReturnType<typeof buildHttpResponse>;

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';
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

describe('deleteController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida params, obtiene workspace, elimina la conversación y retorna 200', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: 'user-1',
            email: 'user@test.com',
        };

        const workspace = {
            id: WORKSPACE_ID,
            name: 'Workspace test',
            role: 'admin',
        } as WorkspaceAccess;

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: ASSISTANT_MESSAGES.CONVERSATION_DELETED_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: PATH,
        } as DeleteHttpResponse;

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedDeleteService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await deleteController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedDeleteService).toHaveBeenCalledWith(CONVERSATION_ID, WORKSPACE_ID);

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            ASSISTANT_MESSAGES.CONVERSATION_DELETED_SUCCESSFULLY,
            PATH,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('lanza ZodError cuando el id no es UUID', async () => {
        const req = createMockRequest({
            params: { id: 'conv-1' },
        });
        const res = createMockResponse();

        await expect(deleteController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).not.toHaveBeenCalled();
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
        expect(mockedDeleteService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando deleteService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: 'user-1',
            email: 'user@test.com',
        };

        const workspace = {
            id: WORKSPACE_ID,
            name: 'Workspace test',
            role: 'admin',
        } as WorkspaceAccess;

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedDeleteService.mockRejectedValue(new Error('service failed'));

        await expect(deleteController(req, res)).rejects.toThrow('service failed');

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});