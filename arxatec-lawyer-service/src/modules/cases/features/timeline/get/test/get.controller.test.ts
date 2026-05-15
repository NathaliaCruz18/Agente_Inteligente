import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { CaseTimeline } from '../../../../../../types';
import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { getController } from '../presentation/get.controller';
import { getService } from '../presentation/get.service';

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

jest.mock('../presentation/get.service', () => ({
    getService: jest.fn(),
}));

const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);
const mockedGetService = jest.mocked(getService);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse<CaseTimeline>>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CASE_TIMELINE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';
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
            case_timeline_id: CASE_TIMELINE_ID,
        },
        path: `/cases/${CASE_ID}/timeline/${CASE_TIMELINE_ID}`,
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

function buildCaseTimeline(): CaseTimeline {
    return {
        id: CASE_TIMELINE_ID,
        case_id: CASE_ID,
        workspace_id: WORKSPACE_ID,
        file_id: FILE_ID,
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
    };
}

function buildHttpResponseMock(path: string, data: CaseTimeline): BuiltResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CASE_TIMELINE_MESSAGES.CASE_TIMELINE_GET_SUCCESSFULLY,
        timestamp: '2026-01-01T00:00:00.000Z',
        path,
        data,
    };
}

describe('getController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida params, llama getService y retorna 200 con data', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const timeline = buildCaseTimeline();
        const httpResponse = buildHttpResponseMock(req.path, timeline);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetService.mockResolvedValue(timeline);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await getController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetService).toHaveBeenCalledTimes(1);
        expect(mockedGetService).toHaveBeenCalledWith(
            {
                case_id: CASE_ID,
                case_timeline_id: CASE_TIMELINE_ID,
            },
            WORKSPACE_ID,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASE_TIMELINE_MESSAGES.CASE_TIMELINE_GET_SUCCESSFULLY,
            req.path,
            timeline,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('lanza ZodError cuando case_id de params es inválido', async () => {
        const req = createMockRequest({
            params: {
                case_id: 'case-1',
                case_timeline_id: CASE_TIMELINE_ID,
            },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(getController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando case_timeline_id de params es inválido', async () => {
        const req = createMockRequest({
            params: {
                case_id: CASE_ID,
                case_timeline_id: 'timeline-1',
            },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(getController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando getService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetService.mockRejectedValue(new Error('service failed'));

        await expect(getController(req, res)).rejects.toThrow('service failed');

        expect(mockedGetService).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});