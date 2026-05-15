import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { getListController } from '../presentation/get_list.controller';
import { getListService } from '../presentation/get_list.service';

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

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type GetListResult = Awaited<ReturnType<typeof getListService>>;
type BuiltHttpResponse = ReturnType<typeof buildHttpResponse>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440002';

function createMockResponse(): Response {
    const res = {} as Response;

    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);

    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        query: {},
        path: '/contacts',
        ...overrides,
    } as Request;
}

function buildAuthenticatedUserMock(): AuthenticatedUser {
    return {
        id: USER_ID,
        email: 'user@test.com',
    };
}

function buildWorkspaceAccessMock(): WorkspaceAccess {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace test',
        role: 'admin',
    };
}

function buildGetListResultMock(): GetListResult {
    return {
        contacts: [
            {
                id: CONTACT_ID,
                full_name: 'Juan Pérez',
                phone: '987654321',
                dni: '12345678',
                email: 'juan@test.com',
                profile_image: 'https://cdn.test/profile.png',
                tags: [
                    {
                        id: '550e8400-e29b-41d4-a716-446655440003',
                        name: 'Cliente VIP',
                        color: 'blue',
                    },
                ],
            },
        ],
        pagination: {
            total: 1,
            page: 1,
            limit: 10,
            total_pages: 1,
            has_next_page: false,
            has_prev_page: false,
        },
    };
}

function buildHttpResponseMock(data: GetListResult): BuiltHttpResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CONTACTS_MESSAGES.CONTACTS_LISTED_SUCCESSFULLY,
        timestamp: '2026-01-01T00:00:00.000Z',
        path: '/contacts',
        data,
    };
}

describe('getListController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('autentica, obtiene workspace, valida query y responde 200 con contactos paginados', async () => {
        const req = createMockRequest({
            query: {
                page: '1',
                limit: '10',
                search: 'juan',
                all: 'false',
            },
        });

        const res = createMockResponse();
        const serviceResult = buildGetListResultMock();
        const httpResponse = buildHttpResponseMock(serviceResult);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getListController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetListService).toHaveBeenCalledTimes(1);
        expect(mockedGetListService).toHaveBeenCalledWith(WORKSPACE_ID, {
            page: '1',
            limit: '10',
            search: 'juan',
            all: 'false',
        });

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CONTACTS_MESSAGES.CONTACTS_LISTED_SUCCESSFULLY,
            '/contacts',
            serviceResult,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('aplica default all=false cuando query viene vacía', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const serviceResult = buildGetListResultMock();
        const httpResponse = buildHttpResponseMock(serviceResult);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await getListController(req, res);

        expect(mockedGetListService).toHaveBeenCalledTimes(1);
        expect(mockedGetListService).toHaveBeenCalledWith(WORKSPACE_ID, {
            all: 'false',
        });
    });

    it('lanza ZodError si page no es numérico', async () => {
        const req = createMockRequest({
            query: {
                page: 'abc',
            },
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(getListController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetListService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError si tag_id no tiene formato UUID', async () => {
        const req = createMockRequest({
            query: {
                tag_id: 'invalid-tag-id',
            },
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(getListController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetListService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando getListService falla', async () => {
        const req = createMockRequest({
            query: {
                all: 'false',
            },
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListService.mockRejectedValue(new Error('service failed'));

        await expect(getListController(req, res)).rejects.toThrow('service failed');

        expect(mockedGetListService).toHaveBeenCalledTimes(1);
        expect(mockedGetListService).toHaveBeenCalledWith(WORKSPACE_ID, {
            all: 'false',
        });

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});