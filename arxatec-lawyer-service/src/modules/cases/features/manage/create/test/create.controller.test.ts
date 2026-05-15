import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { CASES_MANAGE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { CASE_CATEGORY, CASE_STATUS, CASE_URGENCY } from '../../../../../../types';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { createController } from '../presentation/create.controller';
import { createService } from '../presentation/create.service';

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

jest.mock('../presentation/create.service', () => ({
    createService: jest.fn(),
}));

const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);
const mockedCreateService = jest.mocked(createService);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type CreatedCase = Awaited<ReturnType<typeof createService>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse<CreatedCase>>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CASE_ID = '550e8400-e29b-41d4-a716-446655440002';

function createMockResponse(): Response {
    const response = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
    };

    return response as unknown as Response;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    const request = {
        body: {
            title: 'Caso laboral válido',
            description: 'Descripción suficientemente larga para crear un caso válido.',
            category: CASE_CATEGORY.LABOR,
            urgency: CASE_URGENCY.HIGH,
            status: CASE_STATUS.IN_PROGRESS,
            reference_code: 'CASE-001',
        },
        path: '/cases/manage',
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

function buildCreatedCaseMock(): CreatedCase {
    return {
        id: CASE_ID,
        title: 'Caso laboral válido',
        description: 'Descripción suficientemente larga para crear un caso válido.',
        category: CASE_CATEGORY.LABOR,
        urgency: CASE_URGENCY.HIGH,
        status: CASE_STATUS.IN_PROGRESS,
        reference_code: 'CASE-001',
        archived: false,
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        workspace_id: WORKSPACE_ID,
        created_by_user_id: USER_ID,
        contact_id: null,
    } as unknown as CreatedCase;
}

function buildHttpResponseMock(path: string, data: CreatedCase): BuiltResponse {
    return {
        status: HttpStatusCodes.CREATED.code,
        message: HttpStatusCodes.CREATED.message,
        description: CASES_MANAGE_MESSAGES.CASE_CREATED_SUCCESSFULLY,
        timestamp: '2026-01-01T00:00:00.000Z',
        path,
        data,
    } as BuiltResponse;
}

describe('createController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida body, llama createService y retorna 201 con el caso creado', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const createdCase = buildCreatedCaseMock();
        const httpResponse = buildHttpResponseMock(req.path, createdCase);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedCreateService.mockResolvedValue(createdCase);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await createController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedCreateService).toHaveBeenCalledWith(
            {
                title: 'Caso laboral válido',
                description: 'Descripción suficientemente larga para crear un caso válido.',
                category: CASE_CATEGORY.LABOR,
                urgency: CASE_URGENCY.HIGH,
                status: CASE_STATUS.IN_PROGRESS,
                reference_code: 'CASE-001',
            },
            USER_ID,
            WORKSPACE_ID,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.CREATED.code,
            CASES_MANAGE_MESSAGES.CASE_CREATED_SUCCESSFULLY,
            req.path,
            createdCase,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('lanza ZodError cuando el body es inválido', async () => {
        const req = createMockRequest({
            body: {
                title: 'Bad',
                description: 'Corta',
                category: CASE_CATEGORY.LABOR,
            },
        });
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(createController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedCreateService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga error cuando createService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedCreateService.mockRejectedValue(new Error('service failed'));

        await expect(createController(req, res)).rejects.toThrow('service failed');

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});