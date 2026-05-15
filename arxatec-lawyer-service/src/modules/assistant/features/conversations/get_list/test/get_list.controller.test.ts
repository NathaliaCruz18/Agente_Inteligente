import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { getListController } from '../presentation/get_list.controller';
import { getListService } from '../presentation/get_list.service';
import { getAuthenticatedUser, buildHttpResponse } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

jest.mock('../presentation/get_list.service', () => ({
    getListService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    getAuthenticatedUser: jest.fn(),
    buildHttpResponse: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedGetListService = getListService as jest.MockedFunction<typeof getListService>;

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
type GetListResult = Awaited<ReturnType<typeof getListService>>;
type GetListHttpResponse = ReturnType<typeof buildHttpResponse<GetListResult>>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = 'ws-1';

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        query: {},
        path: '/assistant/conversations',
        ...overrides,
    } as unknown as Request;
}

function buildAuthenticatedUser(): AuthenticatedUser {
    return {
        id: USER_ID,
        email: 'user@test.com',
    };
}

function buildWorkspaceAccess(): WorkspaceAccess {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace test',
        role: 'admin',
    } as unknown as WorkspaceAccess;
}

function buildServiceResult(): GetListResult {
    return [
        {
            id: '550e8400-e29b-41d4-a716-446655440001',
            title: 'Contrato',
            is_draft: false,
            folder_id: 'folder-1',
            created_at: '2026-01-01T05:00:00-05:00',
            updated_at: '2026-01-02T07:00:00-05:00',
        },
    ];
}

describe('getListController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('llama a getListService y retorna la lista de conversaciones', async () => {
        const req = createMockRequest({
            query: { search: 'contra' },
        });
        const res = createMockResponse();

        const serviceResult = buildServiceResult();

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: ASSISTANT_MESSAGES.CONVERSATION_LIST_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: req.path,
            data: serviceResult,
        } as unknown as GetListHttpResponse;

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUser());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccess());
        mockedGetListService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getListController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedGetListService).toHaveBeenCalledWith(WORKSPACE_ID, { search: 'contra' }, USER_ID);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            ASSISTANT_MESSAGES.CONVERSATION_LIST_SUCCESSFULLY,
            req.path,
            serviceResult,
        );
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('normaliza search con trim antes de llamar al service', async () => {
        const req = createMockRequest({
            query: { search: '  contra  ' },
        });
        const res = createMockResponse();

        const serviceResult = buildServiceResult();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUser());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccess());
        mockedGetListService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue({
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: ASSISTANT_MESSAGES.CONVERSATION_LIST_SUCCESSFULLY,
            timestamp: '2026-01-01T00:00:00.000Z',
            path: req.path,
            data: serviceResult,
        } as unknown as GetListHttpResponse);

        await getListController(req, res);

        expect(mockedGetListService).toHaveBeenCalledWith(WORKSPACE_ID, { search: 'contra' }, USER_ID);
    });

    it('lanza ZodError cuando el query es inválido', async () => {
        const req = createMockRequest({
            query: { search: ['123'] } as unknown as Request['query'],
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUser());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccess());

        await expect(getListController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedGetListService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando getListService falla', async () => {
        const req = createMockRequest({
            query: { search: 'contra' },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUser());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccess());
        mockedGetListService.mockRejectedValue(new Error('service failed'));

        await expect(getListController(req, res)).rejects.toThrow('service failed');

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});