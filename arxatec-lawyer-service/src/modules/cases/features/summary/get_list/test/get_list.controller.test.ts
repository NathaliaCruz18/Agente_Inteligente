import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CASES_SUMMARY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import type { CaseSummaryListItem } from '../../../../../../types';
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
type BuiltResponse = ReturnType<typeof buildHttpResponse<CaseSummaryListItem[]>>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const SUMMARY_ID = '550e8400-e29b-41d4-a716-446655440020';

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
        path: `/cases/${CASE_ID}/summary`,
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

function buildSummaries(): CaseSummaryListItem[] {
    return [
        {
            id: SUMMARY_ID,
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            version: 1,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-01T01:00:00.000Z'),
        },
    ];
}

function buildHttpResponseMock(path: string, data: CaseSummaryListItem[]): BuiltResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CASES_SUMMARY_MESSAGES.SUMMARY_GET_LIST_SUCCESSFULLY,
        path,
        timestamp: '2026-01-01T00:00:00.000Z',
        data,
    };
}

describe('getListController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida params, llama al service y responde 200 con la lista de summaries', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const summaries = buildSummaries();
        const httpResponse = buildHttpResponseMock(req.path, summaries);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListService.mockResolvedValue(summaries);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getListController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetListService).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASES_SUMMARY_MESSAGES.SUMMARY_GET_LIST_SUCCESSFULLY,
            req.path,
            summaries,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('responde 200 con array vacío cuando no hay summaries', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const summaries: CaseSummaryListItem[] = [];
        const httpResponse = buildHttpResponseMock(req.path, summaries);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetListService.mockResolvedValue(summaries);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getListController(req, res);

        expect(mockedGetListService).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASES_SUMMARY_MESSAGES.SUMMARY_GET_LIST_SUCCESSFULLY,
            req.path,
            summaries,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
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

        await expect(getListController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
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