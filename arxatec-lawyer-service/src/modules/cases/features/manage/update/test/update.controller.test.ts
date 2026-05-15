import type { Request, Response } from 'express';
import { ZodError } from 'zod';
import {
    CASES_MANAGE_MESSAGES,
    HttpStatusCodes,
} from '../../../../../../constants';
import { buildHttpResponse, getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { CASE_CATEGORY, CASE_STATUS, CASE_URGENCY } from '../../../../../../types';
import { updateService } from '../presentation/update.service';
import { updateController } from '../presentation/update.controller';

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

jest.mock('../presentation/update.service', () => ({
    updateService: jest.fn(),
}));

const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);
const mockedUpdateService = jest.mocked(updateService);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440004';

type RequestInput = {
    params?: Record<string, string>;
    body?: Record<string, unknown>;
    path?: string;
};

type ResponseMock = Response & {
    status: jest.Mock<Response, [number]>;
    json: jest.Mock<Response, [unknown]>;
};

function buildRequest(input: RequestInput = {}): Request {
    return {
        params: input.params ?? {
            id: CASE_ID,
        },
        body:
            input.body ??
            {
                title: 'Nuevo título válido',
                description: 'Nueva descripción suficientemente larga.',
                category: CASE_CATEGORY.CIVIL,
                urgency: CASE_URGENCY.MEDIUM,
                status: CASE_STATUS.IN_PROGRESS,
                reference_code: 'CASE-2026-001',
                contact_id: CONTACT_ID,
            },
        path: input.path ?? `/cases/${CASE_ID}`,
    } as unknown as Request;
}

function buildResponse(): ResponseMock {
    const res = {
        status: jest.fn(),
        json: jest.fn(),
    } as unknown as ResponseMock;

    res.status.mockReturnValue(res);
    res.json.mockReturnValue(res);

    return res;
}

describe('updateController', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
            email: 'user@example.com',
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: WORKSPACE_ID,
            name: 'Workspace Test',
            role: 'owner',
        });

        mockedUpdateService.mockResolvedValue();

        mockedBuildHttpResponse.mockReturnValue({
            status: HttpStatusCodes.OK.code,
            message: CASES_MANAGE_MESSAGES.CASE_UPDATED_SUCCESSFULLY,
            description: CASES_MANAGE_MESSAGES.CASE_UPDATED_SUCCESSFULLY,
            path: `/cases/${CASE_ID}`,
            timestamp: new Date().toISOString(),
            data: null,
        });
    });

    it('actualiza un caso y responde 200 con buildHttpResponse', async () => {
        const req = buildRequest();
        const res = buildResponse();

        await updateController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedUpdateService).toHaveBeenCalledTimes(1);
        expect(mockedUpdateService).toHaveBeenCalledWith(
            CASE_ID,
            {
                title: 'Nuevo título válido',
                description: 'Nueva descripción suficientemente larga.',
                category: CASE_CATEGORY.CIVIL,
                urgency: CASE_URGENCY.MEDIUM,
                status: CASE_STATUS.IN_PROGRESS,
                reference_code: 'CASE-2026-001',
                contact_id: CONTACT_ID,
            },
            WORKSPACE_ID,
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASES_MANAGE_MESSAGES.CASE_UPDATED_SUCCESSFULLY,
            req.path,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
    });

    it('permite enviar contact_id null para desconectar contacto', async () => {
        const req = buildRequest({
            body: {
                contact_id: null,
            },
        });

        const res = buildResponse();

        await updateController(req, res);

        expect(mockedUpdateService).toHaveBeenCalledTimes(1);
        expect(mockedUpdateService).toHaveBeenCalledWith(
            CASE_ID,
            {
                contact_id: null,
            },
            WORKSPACE_ID,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledTimes(1);
    });

    it('lanza ZodError cuando el id no tiene formato UUID', async () => {
        const req = buildRequest({
            params: {
                id: 'invalid-id',
            },
        });

        const res = buildResponse();

        await expect(updateController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).not.toHaveBeenCalled();
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
        expect(mockedUpdateService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando el body no cumple el schema', async () => {
        const req = buildRequest({
            body: {
                title: 'bad',
            },
        });

        const res = buildResponse();

        await expect(updateController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).not.toHaveBeenCalled();
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
        expect(mockedUpdateService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});