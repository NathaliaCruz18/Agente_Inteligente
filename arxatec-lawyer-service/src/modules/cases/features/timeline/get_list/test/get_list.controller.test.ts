import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import type { CaseTimelineListResponse } from '../domain/get_list.payload';
import { getListController } from '../presentation/get_list.controller';
import { getListService } from '../presentation/get_list.service';

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

jest.mock('../presentation/get_list.service', () => ({
    getListService: jest.fn(),
}));

const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);
const mockedGetListService = jest.mocked(getListService);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse<CaseTimelineListResponse>>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const USER_ID = '550e8400-e29b-41d4-a716-446655440002';
const TIMELINE_ID = '550e8400-e29b-41d4-a716-446655440003';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440004';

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
        query: {
            page: '2',
            limit: '10',
        },
        path: `/cases/${CASE_ID}/timeline`,
        ...overrides,
    };

    return request as unknown as Request;
}

function buildAuthenticatedUserMock(): AuthenticatedUser {
    return {
        id: USER_ID,
        email: 'lawyer@test.com',
    };
}

function buildWorkspaceAccessMock(): WorkspaceAccess {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace test',
        role: 'admin',
    } as WorkspaceAccess;
}

function buildServiceResponse(): CaseTimelineListResponse {
    return {
        timeline: [
            {
                id: TIMELINE_ID,
                case_id: CASE_ID,
                workspace_id: WORKSPACE_ID,
                file_id: FILE_ID,
                file_name: 'acta.pdf',
                date_iso: '2026-01-15',
                precision: 'day',
                title: 'Audiencia inicial',
                description: 'Se realizó la audiencia inicial.',
                participants: ['Juan Pérez', 'María López'],
                page: 5,
                evidence: 'Acta judicial',
                fingerprint: 'fingerprint-test',
                created_at: new Date('2026-01-01T00:00:00.000Z'),
                updated_at: new Date('2026-01-01T00:00:00.000Z'),
            },
        ],
        pagination: {
            total: 1,
            total_pages: 1,
            page: 2,
            limit: 10,
            has_next_page: false,
            has_prev_page: true,
        },
    };
}

function buildHttpResponseMock(
    path: string,
    data: CaseTimelineListResponse,
): BuiltResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CASE_TIMELINE_MESSAGES.CASE_TIMELINE_LIST_SUCCESSFULLY,
        timestamp: '2026-01-01T00:00:00.000Z',
        path,
        data,
    };
}

describe('getListController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida params/query, llama getListService y retorna 200 con data', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const serviceResponse = buildServiceResponse();
        const httpResponse = buildHttpResponseMock(req.path, serviceResponse);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListService.mockResolvedValue(serviceResponse);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getListController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetListService).toHaveBeenCalledTimes(1);
        expect(mockedGetListService).toHaveBeenCalledWith(
            {
                case_id: CASE_ID,
                page: 2,
                limit: 10,
            },
            WORKSPACE_ID,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASE_TIMELINE_MESSAGES.CASE_TIMELINE_LIST_SUCCESSFULLY,
            req.path,
            serviceResponse,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('lanza ZodError cuando case_id está vacío', async () => {
        const req = createMockRequest({
            params: {
                case_id: '',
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

    it('lanza ZodError cuando page es inválido', async () => {
        const req = createMockRequest({
            query: {
                page: '0',
                limit: '10',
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

    it('lanza ZodError cuando limit es inválido', async () => {
        const req = createMockRequest({
            query: {
                page: '1',
                limit: '101',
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

    it('propaga el error cuando getListService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListService.mockRejectedValue(new Error('service failed'));

        await expect(getListController(req, res)).rejects.toThrow('service failed');

        expect(mockedGetListService).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});