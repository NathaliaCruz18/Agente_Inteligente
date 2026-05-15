import type { Express, Request, Response } from 'express';
import { ZodError } from 'zod';

import {
    buildHttpResponse,
    getAuthenticatedUser,
    getWorkspaceAccess,
} from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { updateService } from '../presentation/update.service';
import { updateController } from '../presentation/update.controller';

jest.mock('../presentation/update.service', () => ({
    updateService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
    getWorkspaceAccess: jest.fn(),
}));

const mockedUpdateService = jest.mocked(updateService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

type AuthenticatedUser = Awaited<ReturnType<typeof getAuthenticatedUser>>;
type WorkspaceAccess = Awaited<ReturnType<typeof getWorkspaceAccess>>;
type BuiltHttpResponse = ReturnType<typeof buildHttpResponse>;

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440002';
const TAG_ID = '550e8400-e29b-41d4-a716-446655440003';

function createMockResponse(): Response {
    const res = {} as Response;

    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);

    return res;
}

function createMockRequest(overrides: Partial<Request> = {}): Request {
    return {
        params: { id: CONTACT_ID },
        body: {},
        path: `/contacts/${CONTACT_ID}`,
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

function buildHttpResponseMock(path: string): BuiltHttpResponse {
    return {
        status: HttpStatusCodes.OK.code,
        message: HttpStatusCodes.OK.message,
        description: CONTACTS_MESSAGES.CONTACT_UPDATED_SUCCESSFULLY,
        timestamp: '2026-01-01T00:00:00.000Z',
        path,
    };
}

function buildAvatarMock(): Express.Multer.File {
    return {
        fieldname: 'avatar',
        originalname: 'avatar.png',
        encoding: '7bit',
        mimetype: 'image/png',
        size: 1024,
        buffer: Buffer.from('avatar'),
        destination: '',
        filename: '',
        path: '',
        stream: null as unknown as Express.Multer.File['stream'],
    };
}

describe('updateController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('valida params/body, llama updateService y responde 200', async () => {
        const req = createMockRequest({
            body: {
                full_name: 'Juan Pérez',
                phone: '987654321',
                dni: '12345678',
                email: 'juan@test.com',
                remove_avatar: 'false',
                tag_ids: [TAG_ID],
            },
        });

        const res = createMockResponse();
        const httpResponse = buildHttpResponseMock(req.path);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedUpdateService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await updateController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedUpdateService).toHaveBeenCalledWith(
            WORKSPACE_ID,
            { id: CONTACT_ID },
            {
                full_name: 'Juan Pérez',
                phone: '987654321',
                dni: '12345678',
                email: 'juan@test.com',
                remove_avatar: false,
                tag_ids: [TAG_ID],
            },
            undefined,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CONTACTS_MESSAGES.CONTACT_UPDATED_SUCCESSFULLY,
            req.path,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('pasa avatar al service cuando req.file existe', async () => {
        const avatar = buildAvatarMock();

        const req = createMockRequest({
            body: {
                full_name: 'Juan Pérez',
            },
            file: avatar,
        });

        const res = createMockResponse();
        const httpResponse = buildHttpResponseMock(req.path);

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedUpdateService.mockResolvedValue();
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await updateController(req, res);

        expect(mockedUpdateService).toHaveBeenCalledWith(
            WORKSPACE_ID,
            { id: CONTACT_ID },
            {
                full_name: 'Juan Pérez',
            },
            avatar,
        );
    });

    it('lanza ZodError si id no tiene formato UUID', async () => {
        const req = createMockRequest({
            params: { id: 'invalid-id' },
            body: {
                full_name: 'Juan Pérez',
            },
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(updateController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedUpdateService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError si body es inválido', async () => {
        const req = createMockRequest({
            body: {
                email: 'invalid-email',
            },
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());

        await expect(updateController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedUpdateService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('propaga el error cuando updateService falla', async () => {
        const req = createMockRequest({
            body: {
                full_name: 'Juan Pérez',
            },
        });

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue(buildAuthenticatedUserMock());
        mockedGetWorkspaceAccess.mockResolvedValue(buildWorkspaceAccessMock());
        mockedUpdateService.mockRejectedValue(new Error('service failed'));

        await expect(updateController(req, res)).rejects.toThrow('service failed');

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});