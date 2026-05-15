import type { Express, Request, Response } from 'express';
import { Readable } from 'stream';
import { ZodError } from 'zod';

import { createController } from '../presentation/create.controller';
import { createService } from '../presentation/create.service';
import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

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
type BuiltHttpResponse = ReturnType<typeof buildHttpResponse>;

function createMockResponse(): Response {
    const res = {} as Response;

    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);

    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        body: {
            full_name: 'Juan Pérez',
            phone: '987654321',
            dni: '12345678',
            email: 'juan@test.com',
        },
        path: '/contacts',
        ...overrides,
    } as Request;
}

function createAvatarFile(): Express.Multer.File {
    return {
        fieldname: 'avatar',
        originalname: 'avatar.png',
        encoding: '7bit',
        mimetype: 'image/png',
        size: 12,
        buffer: Buffer.from('avatar-file'),
        destination: '',
        filename: '',
        path: '',
        stream: Readable.from([]),
    };
}

describe('createController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida, llama a createService y retorna 201', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: 'workspace-1',
            name: 'Workspace test',
            role: 'admin',
        };

        const httpResponse = {
            status: HttpStatusCodes.CREATED.code,
            message: HttpStatusCodes.CREATED.message,
            description: CONTACTS_MESSAGES.CONTACT_CREATED_SUCCESSFULLY,
            path: '/contacts',
            timestamp: '2026-01-01T00:00:00.000Z',
        } as BuiltHttpResponse;

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedCreateService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await createController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedCreateService).toHaveBeenCalledWith(
            {
                full_name: 'Juan Pérez',
                phone: '987654321',
                dni: '12345678',
                email: 'juan@test.com',
            },
            undefined,
            'workspace-1',
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.CREATED.code,
            CONTACTS_MESSAGES.CONTACT_CREATED_SUCCESSFULLY,
            '/contacts',
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.CREATED.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('pasa el avatar a createService cuando req.file existe', async () => {
        const avatar = createAvatarFile();

        const req = createMockRequest({
            file: avatar,
        });

        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: 'workspace-1',
            name: 'Workspace test',
            role: 'admin',
        };

        const httpResponse = {
            status: HttpStatusCodes.CREATED.code,
            message: HttpStatusCodes.CREATED.message,
            description: CONTACTS_MESSAGES.CONTACT_CREATED_SUCCESSFULLY,
            path: '/contacts',
            timestamp: '2026-01-01T00:00:00.000Z',
        } as BuiltHttpResponse;

        mockedGetAuthenticatedUser.mockResolvedValue(authenticatedUser);
        mockedGetWorkspaceAccess.mockResolvedValue(workspace);
        mockedCreateService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await createController(req, res);

        expect(mockedCreateService).toHaveBeenCalledWith(
            {
                full_name: 'Juan Pérez',
                phone: '987654321',
                dni: '12345678',
                email: 'juan@test.com',
            },
            avatar,
            'workspace-1',
        );
    });

    it('lanza ZodError cuando el body es inválido', async () => {
        const req = createMockRequest({
            body: {
                full_name: 'A',
            },
        });

        const res = createMockResponse();

        const authenticatedUser: AuthenticatedUser = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: 'workspace-1',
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
            id: '550e8400-e29b-41d4-a716-446655440000',
            email: 'user@test.com',
        };

        const workspace: WorkspaceAccess = {
            id: 'workspace-1',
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