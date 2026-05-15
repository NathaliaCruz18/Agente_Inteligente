import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import type { CaseEntityWithReferences } from '../../../../../../types';
import { ENTITY_ROLES } from '../../../../../../types';
import { getController } from '../presentation/get.controller';
import { getService } from '../presentation/get.service';

jest.mock('../presentation/get.service', () => ({
    getService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedGetService = jest.mocked(getService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse<CaseEntityWithReferences>>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const ENTITY_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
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
            entity_id: ENTITY_ID,
        },
        path: `/cases/${CASE_ID}/entities/${ENTITY_ID}`,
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

function buildEntityWithReferences(): CaseEntityWithReferences {
    return {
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
                page: 4,
            },
        ],
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        updated_at: new Date('2026-01-02T00:00:00.000Z'),
    };
}

function buildHttpResponseMock(
    path: string,
    data: CaseEntityWithReferences,
): BuiltResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CASE_ENTITY_MESSAGES.CASE_ENTITY_GET_SUCCESSFULLY,
        path,
        timestamp: '2026-01-01T00:00:00.000Z',
        data,
    };
}

describe('getController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida params, llama al service y responde 200 con data', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const entity = buildEntityWithReferences();
        const httpResponse = buildHttpResponseMock(req.path, entity);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedGetService.mockResolvedValue(entity);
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
                entity_id: ENTITY_ID,
            },
            WORKSPACE_ID,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASE_ENTITY_MESSAGES.CASE_ENTITY_GET_SUCCESSFULLY,
            req.path,
            entity,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);

        expect(result).toBe(res);
    });

    it('lanza ZodError cuando case_id es inválido', async () => {
        const req = createMockRequest({
            params: {
                case_id: 'invalid-case-id',
                entity_id: ENTITY_ID,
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

    it('lanza ZodError cuando entity_id es inválido', async () => {
        const req = createMockRequest({
            params: {
                case_id: CASE_ID,
                entity_id: 'invalid-entity-id',
            },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(getController(req, res)).rejects.toBeInstanceOf(ZodError);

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