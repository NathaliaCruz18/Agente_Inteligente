import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { getController } from '../presentation/get.controller';
import { getService } from '../presentation/get.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { getWorkspaceAccess } from '../../../../../utils/workspace_access';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';

jest.mock('../presentation/get.service', () => ({
    getService: jest.fn(),
}));

jest.mock('../../../../../utils', () => ({
    getAuthenticatedUser: jest.fn(),
    buildHttpResponse: jest.fn(),
}));

jest.mock('../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedGetService = jest.mocked(getService);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type GetServiceResponse = Awaited<ReturnType<typeof getService>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse<GetServiceResponse>>;

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(overrides?: Partial<Request>): Request {
    return {
        params: {
            id: '550e8400-e29b-41d4-a716-446655440000',
        },
        path: '/calendar/550e8400-e29b-41d4-a716-446655440000',
        ...overrides,
    } as unknown as Request;
}

describe('getController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 200 con el detalle del evento', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const user: AuthenticatedUser = {
            id: 'user-1',
            email: 'ada@example.com',
            name: 'Ada Lovelace',
        };

        const workspace: WorkspaceAccess = {
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        };

        const eventDetails: GetServiceResponse = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            title: 'Audiencia inicial',
            description: 'Reunión con cliente',
            start_date: '2026-04-01T10:00:00.000-05:00',
            end_date: '2026-04-01T11:00:00.000-05:00',
            location: 'Sala 1',
            reminder_minutes: 30,
            color: 'blue',
            case_id: '660e8400-e29b-41d4-a716-446655440000',
        };

        const httpResponse: BuiltResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: CALENDAR_MESSAGES.EVENT_GET_SUCCESSFULLY,
            path: req.path,
            timestamp: '2026-04-01T00:00:00.000Z',
            data: eventDetails,
        };

        mockedGetAuthenticatedUser.mockResolvedValue(user);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedGetService.mockResolvedValue(eventDetails);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedGetService).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            'workspace-1',
            'user-1',
        );
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CALENDAR_MESSAGES.EVENT_GET_SUCCESSFULLY,
            req.path,
            eventDetails,
        );
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('lanza ZodError cuando el id no tiene formato UUID', async () => {
        const req = createMockRequest({
            params: {
                id: 'event-invalid',
            },
            path: '/calendar/event-invalid',
        });
        const res = createMockResponse();

        const user: AuthenticatedUser = {
            id: 'user-1',
            email: 'ada@example.com',
            name: 'Ada Lovelace',
        };

        const workspace: WorkspaceAccess = {
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        };

        mockedGetAuthenticatedUser.mockResolvedValue(user);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);

        await expect(getController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedGetService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando getService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const user: AuthenticatedUser = {
            id: 'user-1',
            email: 'ada@example.com',
            name: 'Ada Lovelace',
        };

        const workspace: WorkspaceAccess = {
            id: 'workspace-1',
            name: 'Workspace Test',
            role: 'owner',
        };

        mockedGetAuthenticatedUser.mockResolvedValue(user);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedGetService.mockRejectedValue(new Error('service failed'));

        await expect(getController(req, res)).rejects.toThrow('service failed');

        expect(mockedGetService).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            'workspace-1',
            'user-1',
        );
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});