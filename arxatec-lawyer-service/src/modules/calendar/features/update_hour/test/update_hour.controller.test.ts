import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { updateHourController } from '../presentation/update_hour.controller';
import { updateHourService } from '../presentation/update_hour.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { getWorkspaceAccess } from '../../../../../utils/workspace_access';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { AuthUser, RequestWorkspace } from '../../../../../types';

jest.mock('../presentation/update_hour.service', () => ({
    updateHourService: jest.fn(),
}));

jest.mock('../../../../../utils', () => ({
    getAuthenticatedUser: jest.fn(),
    buildHttpResponse: jest.fn(),
}));

jest.mock('../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedUpdateHourService = jest.mocked(updateHourService);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);

const EVENT_ID = '550e8400-e29b-41d4-a716-446655440000';

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function makeUser(): AuthUser {
    return {
        id: 'user-1',
        email: 'ada@example.com',
        name: 'Ada Lovelace',
    };
}

function makeWorkspace(): RequestWorkspace {
    return {
        id: 'workspace-1',
        name: 'Workspace Test',
        role: 'owner',
    };
}

describe('updateHourController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 200 cuando la actualización de hora es exitosa', async () => {
        const req = {
            params: {
                id: EVENT_ID,
            },
            body: {
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
            },
            path: `/calendar/hour/${EVENT_ID}`,
        } as unknown as Request;

        const res = createMockResponse();

        const user = makeUser();
        const workspace = makeWorkspace();

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: CALENDAR_MESSAGES.EVENT_HOUR_UPDATED_SUCCESSFULLY,
            path: req.path,
            timestamp: '2026-03-30T00:00:00.000Z',
        };

        mockedGetAuthenticatedUser.mockResolvedValue(user);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedUpdateHourService.mockResolvedValue(undefined);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await updateHourController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedUpdateHourService).toHaveBeenCalledWith(
            EVENT_ID,
            {
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
            },
            user,
            workspace,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CALENDAR_MESSAGES.EVENT_HOUR_UPDATED_SUCCESSFULLY,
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
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
            },
            path: '/calendar/hour/no-es-uuid',
        } as unknown as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(makeUser());
        mockedGetWorkspaceAccess.mockResolvedValue(makeWorkspace());

        await expect(updateHourController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedUpdateHourService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando el body tiene fechas inválidas', async () => {
        const req = {
            params: {
                id: EVENT_ID,
            },
            body: {
                start_date: 'fecha-invalida',
                end_date: '2026-04-01T11:00:00.000Z',
            },
            path: `/calendar/hour/${EVENT_ID}`,
        } as unknown as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(makeUser());
        mockedGetWorkspaceAccess.mockResolvedValue(makeWorkspace());

        await expect(updateHourController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedUpdateHourService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando start_date no es menor que end_date', async () => {
        const req = {
            params: {
                id: EVENT_ID,
            },
            body: {
                start_date: '2026-04-01T11:00:00.000Z',
                end_date: '2026-04-01T10:00:00.000Z',
            },
            path: `/calendar/hour/${EVENT_ID}`,
        } as unknown as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(makeUser());
        mockedGetWorkspaceAccess.mockResolvedValue(makeWorkspace());

        await expect(updateHourController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedUpdateHourService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando el service falla', async () => {
        const req = {
            params: {
                id: EVENT_ID,
            },
            body: {
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
            },
            path: `/calendar/hour/${EVENT_ID}`,
        } as unknown as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(makeUser());
        mockedGetWorkspaceAccess.mockResolvedValue(makeWorkspace());
        mockedUpdateHourService.mockRejectedValue(new Error('fail'));

        await expect(updateHourController(req, res)).rejects.toThrow('fail');

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});