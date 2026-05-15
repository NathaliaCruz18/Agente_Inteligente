import type { Request, Response } from 'express';

import {
    CASES_MANAGE_MESSAGES,
    HttpStatusCodes,
} from '../../../../../../constants';
import type { Case } from '../../../../../../types';
import {
    CASE_CATEGORY,
    CASE_STATUS,
    CASE_URGENCY,
} from '../../../../../../types';

import {
    buildHttpResponse,
    getAuthenticatedUser,
} from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

import { getController } from '../presentation/get.controller';
import { getService } from '../presentation/get.service';

jest.mock('../presentation/get.service', () => ({
    getService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedGetService = jest.mocked(getService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';

function buildRequest(overrides: Partial<Request> = {}): Request {
    return {
        params: {
            id: CASE_ID,
        },
        path: `/cases/${CASE_ID}`,
        ...overrides,
    } as Request;
}

function buildResponse(): Response {
    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
    };

    return res as unknown as Response;
}

function buildCaseData(overrides: Partial<Case> = {}): Case {
    return {
        id: CASE_ID,
        title: 'Caso de prueba',
        description: 'Descripción completa del caso de prueba.',
        category: CASE_CATEGORY.CIVIL,
        status: CASE_STATUS.IN_PROGRESS,
        urgency: CASE_URGENCY.MEDIUM,
        created_at: new Date('2026-04-29T10:00:00.000Z'),
        reference_code: 'CASE-2026-001',
        contact_id: null,
        folder_id: null,
        lawyer_id: USER_ID,
        creator: null,
        ...overrides,
    };
}

describe('getController', () => {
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
    });

    it('obtiene un caso y responde 200 con buildHttpResponse', async () => {
        const req = buildRequest();
        const res = buildResponse();
        const caseData = buildCaseData();

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: CASES_MANAGE_MESSAGES.CASE_GET_SUCCESSFULLY,
            description: CASES_MANAGE_MESSAGES.CASE_GET_SUCCESSFULLY,
            path: req.path,
            timestamp: new Date().toISOString(),
            data: caseData,
        };

        mockedGetService.mockResolvedValue(caseData);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await getController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetService).toHaveBeenCalledTimes(1);
        expect(mockedGetService).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASES_MANAGE_MESSAGES.CASE_GET_SUCCESSFULLY,
            req.path,
            caseData,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
    });

    it('lanza error de validación cuando id está vacío', async () => {
        const req = buildRequest({
            params: {
                id: '',
            },
        });
        const res = buildResponse();

        await expect(getController(req, res)).rejects.toThrow();

        expect(mockedGetAuthenticatedUser).not.toHaveBeenCalled();
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
        expect(mockedGetService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});