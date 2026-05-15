import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import type { CaseEntityGetListResponse } from '../domain/get_list.payload';
import { ENTITY_ROLES } from '../../../../../../types';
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
type BuiltResponse = ReturnType<typeof buildHttpResponse<CaseEntityGetListResponse>>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const ENTITY_ID = '550e8400-e29b-41d4-a716-446655440001';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440101';

function createMockResponse(): Response {
    const response = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
    };

    return response as unknown as Response;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    const request = {
        params: {
            case_id: CASE_ID,
        },
        query: {},
        path: `/cases/${CASE_ID}/entities`,
        ...overrides,
    };

    return request as unknown as Request;
}

function buildAuthenticatedUserMock(): AuthenticatedUser {
    return {
        id: '550e8400-e29b-41d4-a716-446655440099',
        email: 'user@test.com',
    };
}

function buildWorkspaceAccessMock(): WorkspaceAccess {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace test',
        role: 'admin',
    } as WorkspaceAccess;
}

function buildServiceResult(): CaseEntityGetListResponse {
    return {
        entities: [
            {
                id: ENTITY_ID,
                case_id: CASE_ID,
                workspace_id: WORKSPACE_ID,
                name: 'Juan Pérez',
                description: 'Persona mencionada en el expediente.',
                alias: ['JP'],
                rol: ENTITY_ROLES[0],
                references: [
                    {
                        file_id: FILE_ID,
                        file_name: 'demanda.pdf',
                        page: 3,
                    },
                ],
                created_at: new Date('2026-01-01T00:00:00.000Z'),
                updated_at: new Date('2026-01-02T00:00:00.000Z'),
            },
        ],
        pagination: {
            total: 1,
            total_pages: 1,
            page: 1,
            limit: 10,
            has_next_page: false,
            has_prev_page: false,
        },
    };
}

function buildHttpResponseMock(
    path: string,
    data: CaseEntityGetListResponse,
): BuiltResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CASE_ENTITY_MESSAGES.CASE_ENTITY_LIST_SUCCESSFULLY,
        path,
        timestamp: '2026-01-01T00:00:00.000Z',
        data,
    };
}

describe('getListController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida params/query, llama al service y responde 200 con data', async () => {
        const req = createMockRequest({
            query: {
                page: '1',
                limit: '10',
                search: 'Juan',
            },
        });
        const res = createMockResponse();
        const serviceResult = buildServiceResult();
        const httpResponse = buildHttpResponseMock(req.path, serviceResult);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getListController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetListService).toHaveBeenCalledWith(
            {
                case_id: CASE_ID,
                page: 1,
                limit: 10,
                search: 'Juan',
            },
            WORKSPACE_ID,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASE_ENTITY_MESSAGES.CASE_ENTITY_LIST_SUCCESSFULLY,
            req.path,
            serviceResult,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('lanza ZodError cuando page es inválido', async () => {
        const req = createMockRequest({
            query: {
                page: '0',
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

    it('lanza ZodError cuando limit supera el máximo permitido', async () => {
        const req = createMockRequest({
            query: {
                limit: '101',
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

    it('lanza ZodError cuando search es inválido', async () => {
        const req = createMockRequest({
            query: {
                search: '',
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
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListService.mockRejectedValue(new Error('service failed'));

        await expect(getListController(req, res)).rejects.toThrow('service failed');

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});