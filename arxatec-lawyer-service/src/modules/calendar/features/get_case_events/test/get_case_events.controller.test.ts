import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { getCaseEventsController } from '../presentation/get_case_events.controller';
import { getCaseEventsService } from '../presentation/get_case_events.service';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../utils';
import { getWorkspaceAccess } from '../../../../../utils/workspace_access';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { GetCaseEventsResponse } from '../domain/get_case_events.payload';
import { AuthUser, RequestWorkspace } from '../../../../../types';

jest.mock('../presentation/get_case_events.service', () => ({
    getCaseEventsService: jest.fn(),
}));

jest.mock('../../../../../utils', () => ({
    getAuthenticatedUser: jest.fn(),
    buildHttpResponse: jest.fn(),
}));

jest.mock('../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedGetCaseEventsService = jest.mocked(getCaseEventsService);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(params: Record<string, string>): Request {
    return {
        params,
        path: `/calendar/case/${params.id}`,
    } as unknown as Request;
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

describe('getCaseEventsController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 200 con respuesta HTTP estándar cuando obtiene la lista de eventos del caso', async () => {
        const req = createMockRequest({
            id: '550e8400-e29b-41d4-a716-446655440000',
        });

        const res = createMockResponse();
        const user = makeUser();
        const workspace = makeWorkspace();

        const result: GetCaseEventsResponse = [
            {
                id: 'event-1',
                title: 'Audiencia inicial',
                description: 'Reunión con cliente',
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
                location: 'Sala 1',
                reminder_minutes: 30,
                case: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    title: 'Caso Laboral',
                },
                color: 'blue',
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
        mockedGetCaseEventsService.mockResolvedValue(result);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const response = await getCaseEventsController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetCaseEventsService).toHaveBeenCalledWith(
            { id: '550e8400-e29b-41d4-a716-446655440000' },
            'workspace-1',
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

    it('lanza ZodError cuando el id del caso es inválido', async () => {
        const req = createMockRequest({
            id: 'no-es-uuid',
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(makeUser());
        mockedGetWorkspaceAccess.mockResolvedValue(makeWorkspace());

        await expect(getCaseEventsController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedGetCaseEventsService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando el service falla', async () => {
        const req = createMockRequest({
            id: '550e8400-e29b-41d4-a716-446655440000',
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(makeUser());
        mockedGetWorkspaceAccess.mockResolvedValue(makeWorkspace());
        mockedGetCaseEventsService.mockRejectedValue(new Error('fail'));

        await expect(getCaseEventsController(req, res)).rejects.toThrow('fail');

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});