import type { Request, Response } from 'express';
import { ZodError } from 'zod';
import {
    CASES_MANAGE_MESSAGES,
    HttpStatusCodes,
} from '../../../../../../constants';
import { CASE_STATUS } from '../../../../../../types';
import { buildHttpResponse } from '../../../../../../utils/build_http_response';
import { getAuthenticatedUser } from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';
import { updateStatusService } from '../presentation/update_status.service';
import { updateStatusController } from '../presentation/update_status.controller';

jest.mock('../../../../../../utils/build_http_response', () => ({
    buildHttpResponse: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

jest.mock('../presentation/update_status.service', () => ({
    updateStatusService: jest.fn(),
}));

const mockedBuildHttpResponse = buildHttpResponse as unknown as jest.MockedFunction<
    (
        status: number,
        message: string,
        path: string,
        data?: unknown,
        meta?: unknown,
    ) => unknown
>;

const mockedGetAuthenticatedUser = getAuthenticatedUser as unknown as jest.MockedFunction<
    (req: Request) => Promise<{ id: string; email: string }>
>;

const mockedGetWorkspaceAccess = getWorkspaceAccess as unknown as jest.MockedFunction<
    (req: Request) => Promise<{ id: string; name: string; role: string }>
>;

const mockedUpdateStatusService = updateStatusService as unknown as jest.MockedFunction<
    (
        caseId: string,
        payload: { status: typeof CASE_STATUS[keyof typeof CASE_STATUS]; note?: string },
        userId: string,
        workspaceId: string,
    ) => Promise<void>
>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';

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
        body: input.body ?? {
            status: CASE_STATUS.CLOSED,
        },
        path: input.path ?? `/cases/${CASE_ID}/status`,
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

describe('updateStatusController', () => {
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

        mockedUpdateStatusService.mockResolvedValue();

        mockedBuildHttpResponse.mockReturnValue({
            status: HttpStatusCodes.OK.code,
            message: CASES_MANAGE_MESSAGES.CASE_UPDATED_SUCCESSFULLY,
            description: CASES_MANAGE_MESSAGES.CASE_UPDATED_SUCCESSFULLY,
            path: `/cases/${CASE_ID}/status`,
            timestamp: new Date().toISOString(),
            data: null,
        });
    });

    it('actualiza el status y responde 200 con buildHttpResponse', async () => {
        const req = buildRequest();
        const res = buildResponse();

        await updateStatusController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedUpdateStatusService).toHaveBeenCalledTimes(1);
        expect(mockedUpdateStatusService).toHaveBeenCalledWith(
            CASE_ID,
            {
                status: CASE_STATUS.CLOSED,
            },
            USER_ID,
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

    it('acepta note en el body y lo pasa al service', async () => {
        const req = buildRequest({
            body: {
                status: CASE_STATUS.CLOSED,
                note: 'Cambio aprobado por revisión interna.',
            },
        });

        const res = buildResponse();

        await updateStatusController(req, res);

        expect(mockedUpdateStatusService).toHaveBeenCalledTimes(1);
        expect(mockedUpdateStatusService).toHaveBeenCalledWith(
            CASE_ID,
            {
                status: CASE_STATUS.CLOSED,
                note: 'Cambio aprobado por revisión interna.',
            },
            USER_ID,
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

        await expect(updateStatusController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedUpdateStatusService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando status no es válido', async () => {
        const req = buildRequest({
            body: {
                status: 'invalid-status',
            },
        });

        const res = buildResponse();

        await expect(updateStatusController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedUpdateStatusService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza ZodError cuando note supera 255 caracteres', async () => {
        const req = buildRequest({
            body: {
                status: CASE_STATUS.CLOSED,
                note: 'a'.repeat(256),
            },
        });

        const res = buildResponse();

        await expect(updateStatusController(req, res)).rejects.toBeInstanceOf(ZodError);

        expect(mockedUpdateStatusService).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});