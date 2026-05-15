import type { Request, Response } from 'express';

import {
    CASES_MANAGE_MESSAGES,
    HttpStatusCodes,
} from '../../../../../../constants';
import {
    CASE_CATEGORY,
    CASE_STATUS,
    CASE_URGENCY,
} from '../../../../../../types';
import type { GetListResponse } from '../domain/get_list.payload';

import {
    buildHttpResponse,
    getAuthenticatedUser,
} from '../../../../../../utils';
import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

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

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440004';

function buildRequest(overrides: Partial<Request> = {}): Request {
    return {
        query: {},
        path: '/cases',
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

function buildServiceResult(): GetListResponse {
    return {
        cases: [
            {
                id: '550e8400-e29b-41d4-a716-446655440001',
                title: 'Caso de prueba',
                description: 'Descripción completa del caso de prueba.',
                category: CASE_CATEGORY.CIVIL,
                status: CASE_STATUS.IN_PROGRESS,
                urgency: CASE_URGENCY.MEDIUM,
                created_at: new Date('2026-04-29T10:00:00.000Z'),
                reference_code: 'CASE-2026-001',
                contact_id: CONTACT_ID,
                folder_id: null,
                lawyer_id: USER_ID,
                creator: null,
            },
        ],
        pagination: {
            total: 1,
            total_pages: 1,
            page: 1,
            limit: 10,
            has_next_page: false,
            has_prev_page: false,
        },
    };
}

describe('getListController', () => {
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

    it('lista casos y responde 200 con buildHttpResponse', async () => {
        const req = buildRequest({
            query: {
                page: '1',
                limit: '10',
                search: 'contrato',
                category: CASE_CATEGORY.CIVIL,
                status: CASE_STATUS.IN_PROGRESS,
                urgency: CASE_URGENCY.MEDIUM,
                contact_id: CONTACT_ID,
                archived: 'false',
            },
        });

        const res = buildResponse();
        const serviceResult = buildServiceResult();

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: CASES_MANAGE_MESSAGES.CASE_LIST_SUCCESSFULLY,
            description: CASES_MANAGE_MESSAGES.CASE_LIST_SUCCESSFULLY,
            path: req.path,
            timestamp: new Date().toISOString(),
            data: serviceResult,
        };

        mockedGetListService.mockResolvedValue(serviceResult);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await getListController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledTimes(1);
        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);

        expect(mockedGetWorkspaceAccess).toHaveBeenCalledTimes(1);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedGetListService).toHaveBeenCalledTimes(1);
        expect(mockedGetListService).toHaveBeenCalledWith(WORKSPACE_ID, {
            page: 1,
            limit: 10,
            search: 'contrato',
            category: CASE_CATEGORY.CIVIL,
            status: CASE_STATUS.IN_PROGRESS,
            urgency: CASE_URGENCY.MEDIUM,
            contact_id: CONTACT_ID,
            archived: 'false',
        });

        expect(mockedBuildHttpResponse).toHaveBeenCalledTimes(1);
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            CASES_MANAGE_MESSAGES.CASE_LIST_SUCCESSFULLY,
            req.path,
            serviceResult,
        );

        expect(res.status).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);

        expect(res.json).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
    });

    it('lanza error de validación cuando page no es positivo', async () => {
        const req = buildRequest({
            query: {
                page: '0',
            },
        });

        const res = buildResponse();

        await expect(getListController(req, res)).rejects.toThrow();

        expect(mockedGetAuthenticatedUser).not.toHaveBeenCalled();
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
        expect(mockedGetListService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza error de validación cuando limit supera 100', async () => {
        const req = buildRequest({
            query: {
                limit: '101',
            },
        });

        const res = buildResponse();

        await expect(getListController(req, res)).rejects.toThrow();

        expect(mockedGetAuthenticatedUser).not.toHaveBeenCalled();
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
        expect(mockedGetListService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza error de validación cuando archived tiene un valor inválido', async () => {
        const req = buildRequest({
            query: {
                archived: 'yes',
            },
        });

        const res = buildResponse();

        await expect(getListController(req, res)).rejects.toThrow();

        expect(mockedGetAuthenticatedUser).not.toHaveBeenCalled();
        expect(mockedGetWorkspaceAccess).not.toHaveBeenCalled();
        expect(mockedGetListService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();

        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});