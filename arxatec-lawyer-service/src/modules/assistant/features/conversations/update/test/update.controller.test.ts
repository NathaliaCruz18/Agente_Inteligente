import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { updateController } from '../presentation/update.controller';
import { updateService } from '../presentation/update.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

jest.mock('../presentation/update.service', () => ({
    updateService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedUpdateService = updateService as jest.MockedFunction<typeof updateService>;
const mockedBuildHttpResponse = buildHttpResponse as jest.MockedFunction<typeof buildHttpResponse>;
const mockedGetAuthenticatedUser = getAuthenticatedUser as jest.MockedFunction<
    typeof getAuthenticatedUser
>;
const mockedGetWorkspaceAccess = getWorkspaceAccess as jest.MockedFunction<
    typeof getWorkspaceAccess
>;

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type UpdateHttpResponse = ReturnType<typeof buildHttpResponse>;

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        params: { id: '550e8400-e29b-41d4-a716-446655440000' },
        body: { title: 'Nuevo título' },
        path: '/assistant/conversations/550e8400-e29b-41d4-a716-446655440000',
        ...overrides,
    } as unknown as Request;
}

describe('updateController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('llama a updateService y retorna éxito', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const mockAuthenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            email: 'user@test.com',
        };

        const mockWorkspace = {
            id: 'ws-1',
            name: 'Workspace test',
            role: 'admin',
        } as unknown as WorkspaceAccess;

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: ASSISTANT_MESSAGES.CONVERSATION_UPDATED_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: req.path,
        } as unknown as UpdateHttpResponse;

        mockedGetAuthenticatedUser.mockResolvedValue(mockAuthenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(mockWorkspace);
        mockedUpdateService.mockResolvedValue(undefined);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await updateController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedUpdateService).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            { title: 'Nuevo título' },
            'ws-1',
        );
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            ASSISTANT_MESSAGES.CONVERSATION_UPDATED_SUCCESSFULLY,
            req.path,
        );
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('lanza ZodError cuando el id es inválido', async () => {
        const req = createMockRequest({
            params: { id: 'conv-1' },
            path: '/assistant/conversations/conv-1',
        });
        const res = createMockResponse();

        await expect(updateController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).not.toHaveBeenCalled();
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
        expect(mockedUpdateService).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando el body es inválido', async () => {
        const req = createMockRequest({
            body: { title: 123 } as unknown as Request['body'],
        });
        const res = createMockResponse();

        const mockAuthenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            email: 'user@test.com',
        };

        const mockWorkspace = {
            id: 'ws-1',
            name: 'Workspace test',
            role: 'admin',
        } as unknown as WorkspaceAccess;

        mockedGetAuthenticatedUser.mockResolvedValue(mockAuthenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(mockWorkspace);

        await expect(updateController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedUpdateService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando updateService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const mockAuthenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            email: 'user@test.com',
        };

        const mockWorkspace = {
            id: 'ws-1',
            name: 'Workspace test',
            role: 'admin',
        } as unknown as WorkspaceAccess;

        mockedGetAuthenticatedUser.mockResolvedValue(mockAuthenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(mockWorkspace);
        mockedUpdateService.mockRejectedValue(new Error('service failed'));

        await expect(updateController(req, res)).rejects.toThrow('service failed');
    });
});