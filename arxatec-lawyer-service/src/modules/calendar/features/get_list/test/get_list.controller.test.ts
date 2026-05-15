import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { getListController } from '../presentation/get_list.controller';
import { getListService } from '../presentation/get_list.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { getWorkspaceAccess } from '../../../../../utils/workspace_access';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { GetListResponse } from '../domain/get_list.payload';
import { AuthUser, RequestWorkspace } from '../../../../../types';

jest.mock('../presentation/get_list.service', () => ({
    getListService: jest.fn(),
}));

jest.mock('../../../../../utils', () => ({
    getAuthenticatedUser: jest.fn(),
    buildHttpResponse: jest.fn(),
}));

jest.mock('../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedGetListService = jest.mocked(getListService);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);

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

describe('getListController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 200 con respuesta HTTP estándar cuando obtiene la lista de eventos', async () => {
        const req = {
            query: {
                start: '2026-04-01T00:00:00.000Z',
                end: '2026-04-30T23:59:59.000Z',
                case_id: '550e8400-e29b-41d4-a716-446655440000',
            },
            path: '/calendar',
        } as unknown as Request;

        const res = createMockResponse();

        const user = makeUser();
        const workspace = makeWorkspace();

        const result: GetListResponse = [
            {
                id: 'event-1',
                title: 'Audiencia inicial',
                description: 'Reunión con cliente',
                start_date: '2026-04-01T10:00:00-05:00',
                end_date: '2026-04-01T11:00:00-05:00',
                location: 'Sala 1',
                reminder_minutes: 30,
                color: 'blue',
                case: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    title: 'Caso Laboral',
                },
            },
        ];

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: CALENDAR_MESSAGES.EVENT_GET_LIST_SUCCESSFULLY,
            path: req.path,
            timestamp: '2026-03-30T00:00:00.000Z',
            data: result,
        };

        mockedGetAuthenticatedUser.mockResolvedValue(user);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedGetListService.mockResolvedValue(result);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const response = await getListController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetListService).toHaveBeenCalledWith(
            {
                start: '2026-04-01T00:00:00.000Z',
                end: '2026-04-30T23:59:59.000Z',
                case_id: '550e8400-e29b-41d4-a716-446655440000',
            },
            workspace,
            'user-1',
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CALENDAR_MESSAGES.EVENT_GET_LIST_SUCCESSFULLY,
            req.path,
            result,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(response).toBe(res);
    });

    it('lanza ZodError cuando el query es inválido', async () => {
        const req = {
            query: {
                case_id: 'no-es-uuid',
                start: 'fecha-invalida',
            },
            path: '/calendar',
        } as unknown as Request;

        const res = createMockResponse();

        await expect(getListController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).not.toHaveBeenCalled();
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
        expect(mockedGetListService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando el service falla', async () => {
        const req = {
            query: {},
            path: '/calendar',
        } as unknown as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(makeUser());
        mockedGetWorkspaceAccess.mockResolvedValue(makeWorkspace());
        mockedGetListService.mockRejectedValue(new Error('fail'));

        await expect(getListController(req, res)).rejects.toThrow('fail');

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});