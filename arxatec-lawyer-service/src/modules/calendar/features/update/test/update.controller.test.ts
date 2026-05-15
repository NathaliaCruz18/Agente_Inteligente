import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { updateController } from '../presentation/update.controller';
import { updateService } from '../presentation/update.service';
import { buildHttpResponse, getAuthenticatedUser, getWorkspaceAccess } from '../../../../../utils';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { AuthUser, RequestWorkspace } from '../../../../../types';

jest.mock('../presentation/update.service', () => ({
    updateService: jest.fn(),
}));

jest.mock('../../../../../utils', () => ({
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
    buildHttpResponse: jest.fn(),
}));

const mockedUpdateService = jest.mocked(updateService);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

describe('updateController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 200 cuando la actualización del evento es exitosa', async () => {
        const req = {
            params: {
                id: '550e8400-e29b-41d4-a716-446655440000',
            },
            body: {
                title: 'Audiencia inicial',
                color: 'blue',
            },
            path: '/calendar/550e8400-e29b-41d4-a716-446655440000',
        } as unknown as Request;

        const res = createMockResponse();

        const user: AuthUser = {
            id: 'user-1',
            email: 'ada@example.com',
            name: 'Ada Lovelace',
        };

        const workspace: RequestWorkspace = {
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        };

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: CALENDAR_MESSAGES.EVENT_UPDATED_SUCCESSFULLY,
            path: req.path,
            timestamp: '2026-04-30T00:00:00.000Z',
        };

        mockedGetAuthenticatedUser.mockResolvedValue(user);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedUpdateService.mockResolvedValue(undefined);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await updateController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedUpdateService).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            {
                title: 'Audiencia inicial',
                color: 'blue',
            },
            user,
            workspace,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CALENDAR_MESSAGES.EVENT_UPDATED_SUCCESSFULLY,
            req.path,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
    });

    it('lanza ZodError cuando el id del evento es inválido', async () => {
        const req = {
            params: {
                id: 'no-es-uuid',
            },
            body: {
                color: 'blue',
            },
            path: '/calendar/no-es-uuid',
        } as unknown as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: 'user-1',
            email: 'ada@example.com',
            name: 'Ada Lovelace',
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        });

        await expect(updateController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedUpdateService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando el body es inválido', async () => {
        const req = {
            params: {
                id: '550e8400-e29b-41d4-a716-446655440000',
            },
            body: {
                title: 'No',
                color: 'blue',
            },
            path: '/calendar/550e8400-e29b-41d4-a716-446655440000',
        } as unknown as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: 'user-1',
            email: 'ada@example.com',
            name: 'Ada Lovelace',
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        });

        await expect(updateController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedUpdateService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando el service falla', async () => {
        const req = {
            params: {
                id: '550e8400-e29b-41d4-a716-446655440000',
            },
            body: {
                color: 'blue',
            },
            path: '/calendar/550e8400-e29b-41d4-a716-446655440000',
        } as unknown as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: 'user-1',
            email: 'ada@example.com',
            name: 'Ada Lovelace',
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        });

        mockedUpdateService.mockRejectedValue(new Error('fail'));

        await expect(updateController(req, res)).rejects.toThrow('fail');

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});