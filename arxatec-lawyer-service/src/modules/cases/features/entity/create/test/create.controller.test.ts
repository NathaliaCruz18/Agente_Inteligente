import type { Request, Response } from 'express';
import { ZodError } from 'zod';

import { createController } from '../presentation/create.controller';
import { createService } from '../presentation/create.service';
import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { ENTITY_ROLES } from '../../../../../../types';

jest.mock('../presentation/create.service', () => ({
    createService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedCreateService = jest.mocked(createService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440001';

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        params: { case_id: CASE_ID },
        body: {
            name: 'Juan Pérez',
            description: 'Persona mencionada en el expediente.',
            alias: ['JP'],
            rol: ENTITY_ROLES[0],
            references: [{ file_id: FILE_ID, page: 4 }],
        },
        path: `/cases/${CASE_ID}/entities`,
        ...overrides,
    } as Request;
}

describe('createController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida el request, llama al service y responde 201', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440099',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: WORKSPACE_ID,
            name: 'Workspace test',
            role: 'admin',
        };

        const httpResponse: BuiltResponse = {
            status: HttpStatusCodes.CREATED.code,
            message: HttpStatusCodes.CREATED.message,
            description: CASE_ENTITY_MESSAGES.CASE_ENTITY_CREATED_SUCCESSFULLY,
            path: req.path,
            timestamp: '2026-01-01T00:00:00.000Z',
        };

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedCreateService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await createController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);
        expect(mockedCreateService).toHaveBeenCalledWith(
            {
                case_id: CASE_ID,
                name: 'Juan Pérez',
                description: 'Persona mencionada en el expediente.',
                alias: ['JP'],
                rol: ENTITY_ROLES[0],
                references: [{ file_id: FILE_ID, page: 4 }],
            },
            WORKSPACE_ID,
        );
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.CREATED.code,
            CASE_ENTITY_MESSAGES.CASE_ENTITY_CREATED_SUCCESSFULLY,
            req.path,
        );
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('aplica defaults del schema para alias y references', async () => {
        const req = createMockRequest({
            body: {
                name: 'Juan Pérez',
                description: 'Persona mencionada en el expediente.',
                rol: ENTITY_ROLES[0],
            },
        });
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440099',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: WORKSPACE_ID,
            name: 'Workspace test',
            role: 'admin',
        };

        const httpResponse: BuiltResponse = {
            status: HttpStatusCodes.CREATED.code,
            message: HttpStatusCodes.CREATED.message,
            description: CASE_ENTITY_MESSAGES.CASE_ENTITY_CREATED_SUCCESSFULLY,
            path: req.path,
            timestamp: '2026-01-01T00:00:00.000Z',
        };

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedCreateService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await createController(req, res);

        expect(mockedCreateService).toHaveBeenCalledWith(
            {
                case_id: CASE_ID,
                name: 'Juan Pérez',
                description: 'Persona mencionada en el expediente.',
                alias: [],
                rol: ENTITY_ROLES[0],
                references: [],
            },
            WORKSPACE_ID,
        );
    });

    it('lanza ZodError cuando case_id es inválido', async () => {
        const req = createMockRequest({
            params: { case_id: 'invalid-case-id' },
        });
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440099',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: WORKSPACE_ID,
            name: 'Workspace test',
            role: 'admin',
        };

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);

        await expect(createController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedCreateService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando el body es inválido', async () => {
        const req = createMockRequest({
            body: {
                name: 'J',
                description: '',
                rol: ENTITY_ROLES[0],
            },
        });
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440099',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: WORKSPACE_ID,
            name: 'Workspace test',
            role: 'admin',
        };

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);

        await expect(createController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedCreateService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando createService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440099',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: WORKSPACE_ID,
            name: 'Workspace test',
            role: 'admin',
        };

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedCreateService.mockRejectedValue(new Error('service failed'));

        await expect(createController(req, res)).rejects.toThrow('service failed');

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});