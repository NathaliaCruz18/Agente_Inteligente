import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { updateTitleController } from '../presentation/update_title.controller';
import { updateTitleService } from '../presentation/update_title.service';
import { getAuthenticatedUser, buildHttpResponse } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

jest.mock('../presentation/update_title.service', () => ({
    updateTitleService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedUpdateTitleService =
    updateTitleService as jest.MockedFunction<typeof updateTitleService>;

const mockedBuildHttpResponse =
    buildHttpResponse as jest.MockedFunction<typeof buildHttpResponse>;

const mockedGetAuthenticatedUser =
    getAuthenticatedUser as jest.MockedFunction<typeof getAuthenticatedUser>;

const mockedGetWorkspaceAccess =
    getWorkspaceAccess as jest.MockedFunction<typeof getWorkspaceAccess>;

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type UpdateTitleResult = Awaited<ReturnType<typeof updateTitleService>>;
type HttpResponseResult = ReturnType<typeof buildHttpResponse>;

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        params: { id: '550e8400-e29b-41d4-a716-446655440000' },
        query: { query: 'Nuevo título generado' },
        path: '/assistant/conversations/550e8400-e29b-41d4-a716-446655440000/title',
        ...overrides,
    } as unknown as Request;
}

describe('updateTitleController', () => {
    const conversationId = '550e8400-e29b-41d4-a716-446655440000';

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('actualiza el título y responde 200 con la estructura esperada', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440001',
            email: 'ada@example.com',
        };

        const workspace = {
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        } as unknown as WorkspaceAccess;

        const result: UpdateTitleResult = {
            id: conversationId,
            title: 'Nuevo título generado',
            updated_at: new Date('2026-04-01T10:00:00.000Z'),
        };

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: ASSISTANT_MESSAGES.CONVERSATION_UPDATED_SUCCESSFULLY,
            timestamp: '2026-04-01T10:00:00.000Z',
            path: req.path,
            data: result,
        } as unknown as HttpResponseResult;

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedUpdateTitleService.mockResolvedValue(result);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const response = await updateTitleController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedUpdateTitleService).toHaveBeenCalledWith(
            conversationId,
            'workspace-1',
            'Nuevo título generado',
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            ASSISTANT_MESSAGES.CONVERSATION_UPDATED_SUCCESSFULLY,
            req.path,
            result,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(response).toBe(res);
    });

    it('actualiza el título cuando no se envía query', async () => {
        const req = createMockRequest({
            query: {},
        });
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440001',
            email: 'ada@example.com',
        };

        const workspace = {
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        } as unknown as WorkspaceAccess;

        const result: UpdateTitleResult = {
            id: conversationId,
            title: 'Consulta sin título',
            updated_at: new Date('2026-04-01T10:00:00.000Z'),
        };

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: ASSISTANT_MESSAGES.CONVERSATION_UPDATED_SUCCESSFULLY,
            timestamp: '2026-04-01T10:00:00.000Z',
            path: req.path,
            data: result,
        } as unknown as HttpResponseResult;

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedUpdateTitleService.mockResolvedValue(result);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await updateTitleController(req, res);

        expect(mockedUpdateTitleService).toHaveBeenCalledWith(
            conversationId,
            'workspace-1',
            undefined,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
    });

    it('lanza ZodError cuando el id es inválido', async () => {
        const req = createMockRequest({
            params: { id: 'conv-1' },
            path: '/assistant/conversations/conv-1/title',
        });
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440001',
            email: 'ada@example.com',
        };

        const workspace = {
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        } as unknown as WorkspaceAccess;

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);

        await expect(updateTitleController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedUpdateTitleService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando query es inválido', async () => {
        const req = createMockRequest({
            query: { query: 123 } as unknown as Request['query'],
        });
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440001',
            email: 'ada@example.com',
        };

        const workspace = {
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        } as unknown as WorkspaceAccess;

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);

        await expect(updateTitleController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedUpdateTitleService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando el service falla', async () => {
        const req = createMockRequest({
            query: { query: 'Nuevo título' },
        });
        const res = createMockResponse();
        const error = new Error('service failed');

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440001',
            email: 'ada@example.com',
        };

        const workspace = {
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        } as unknown as WorkspaceAccess;

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedUpdateTitleService.mockRejectedValue(error);

        await expect(updateTitleController(req, res)).rejects.toThrow('service failed');

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedUpdateTitleService).toHaveBeenCalledWith(
            conversationId,
            'workspace-1',
            'Nuevo título',
        );
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});