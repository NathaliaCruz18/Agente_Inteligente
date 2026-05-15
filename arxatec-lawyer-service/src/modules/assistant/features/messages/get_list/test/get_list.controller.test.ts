import type { Request, Response } from 'express';

import { getListController } from '../presentation/get_list.controller';
import { getListService } from '../presentation/get_list.service';

import {
    buildHttpResponse,
    getAuthenticatedUser,
} from '../../../../../../utils';

import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { GetListResponse } from '../domain/get_list.payload';

jest.mock('../presentation/get_list.service', () => ({
    getListService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedGetListService = jest.mocked(getListService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const USER_ID = '550e8400-e29b-41d4-a716-446655440002';

function createMockResponse(): Response {
    const response: Partial<Response> = {};

    response.status = jest.fn(() => response as Response);
    response.json = jest.fn(() => response as Response);

    return response as Response;
}

function createMockWorkspace(): Awaited<ReturnType<typeof getWorkspaceAccess>> {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace Test',
        role: 'owner',
    };
}

describe('getListController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('obtiene mensajes y responde con buildHttpResponse', async () => {
        const req = {
            params: {
                id: CONVERSATION_ID,
            },
            path: `/assistant/messages/${CONVERSATION_ID}`,
        } as Partial<Request> as Request;

        const res = createMockResponse();

        const messages: GetListResponse = [
            {
                id: 'message-1',
                conversation_id: CONVERSATION_ID,
                role: 'lawyer',
                content: 'Hola',
                created_at: '2026-01-01T10:00:00.000Z',
            },
        ];

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: 'OK',
            description: ASSISTANT_MESSAGES.MESSAGE_LIST_SUCCESSFULLY,
            path: req.path,
            timestamp: '2026-01-01T00:00:00.000Z',
            data: messages,
            meta: null,
        };

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
        });

        mockedGetWorkspaceAccess.mockResolvedValue(createMockWorkspace());

        mockedGetListService.mockResolvedValue(messages);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await getListController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetListService).toHaveBeenCalledWith(
            CONVERSATION_ID,
            WORKSPACE_ID,
            USER_ID,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            ASSISTANT_MESSAGES.MESSAGE_LIST_SUCCESSFULLY,
            req.path,
            messages,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
    });

    it('lanza error de validación si el id no es UUID', async () => {
        const req = {
            params: {
                id: 'invalid-id',
            },
            path: '/assistant/messages/invalid-id',
        } as Partial<Request> as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
        });

        mockedGetWorkspaceAccess.mockResolvedValue(createMockWorkspace());

        await expect(getListController(req, res)).rejects.toThrow();

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetListService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});