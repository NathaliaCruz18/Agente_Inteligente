import type { Request, Response } from 'express';

import { improvePromptController } from '../presentation/improve.controller';
import { improvePromptService } from '../presentation/improve.service';

import {
    buildHttpResponse,
    getAuthenticatedUser,
} from '../../../../../../utils';

import { getWorkspaceAccess } from '../../../../../../utils/workspace_access';

import { ASSISTANT_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { ImprovePromptResponse } from '../domain/improve.payload';

jest.mock('../presentation/improve.service', () => ({
    improvePromptService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
    getAuthenticatedUser: jest.fn(),
}));

jest.mock('../../../../../../utils/workspace_access', () => ({
    getWorkspaceAccess: jest.fn(),
}));

const mockedImprovePromptService = jest.mocked(improvePromptService);
const mockedBuildHttpResponse = jest.mocked(buildHttpResponse);
const mockedGetAuthenticatedUser = jest.mocked(getAuthenticatedUser);
const mockedGetWorkspaceAccess = jest.mocked(getWorkspaceAccess);

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';

function createMockResponse(): Response {
    const response: Partial<Response> = {};

    response.status = jest.fn(() => response as Response);
    response.json = jest.fn(() => response as Response);

    return response as Response;
}

describe('improvePromptController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('mejora el prompt y responde con buildHttpResponse', async () => {
        const req = {
            body: {
                query: 'Tengo un problema con un contrato de alquiler',
            },
            path: '/assistant/prompt/improve',
        } as Partial<Request> as Request;

        const res = createMockResponse();

        const serviceResponse: ImprovePromptResponse = {
            items: [
                {
                    question: '¿En qué jurisdicción aplica tu consulta?',
                    answers: ['Perú', 'España', 'No lo sé'],
                },
                {
                    question: '¿Qué problema concreto ocurrió?',
                    answers: ['Incumplimiento', 'Cobro indebido', 'Terminación del contrato'],
                },
                {
                    question: '¿Qué resultado buscas?',
                    answers: ['Reclamar', 'Negociar', 'Recibir orientación'],
                },
            ],
        };

        const httpResponse = {
            status: HttpStatusCodes.OK.code,
            message: 'OK',
            description: ASSISTANT_MESSAGES.PROMPT_IMPROVE_SUCCESSFULLY,
            path: req.path,
            timestamp: new Date('2026-01-01T00:00:00.000Z').toISOString(),
            data: serviceResponse,
            meta: null,
        };

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: WORKSPACE_ID,
            name: 'Workspace Test',
            role: 'owner',
        });

        mockedImprovePromptService.mockResolvedValue(serviceResponse);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        await improvePromptController(req, res);

        expect(mockedGetAuthenticatedUser).toHaveBeenCalledWith(req);
        expect(mockedGetWorkspaceAccess).toHaveBeenCalledWith(req);

        expect(mockedImprovePromptService).toHaveBeenCalledWith(
            'Tengo un problema con un contrato de alquiler',
        );

        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            ASSISTANT_MESSAGES.PROMPT_IMPROVE_SUCCESSFULLY,
            req.path,
            serviceResponse,
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
    });

    it('lanza error de validación cuando query está vacío', async () => {
        const req = {
            body: {
                query: '   ',
            },
            path: '/assistant/prompt/improve',
        } as Partial<Request> as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: WORKSPACE_ID,
            name: 'Workspace Test',
            role: 'owner',
        });

        await expect(improvePromptController(req, res)).rejects.toThrow();

        expect(mockedImprovePromptService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza error de validación cuando query no es string', async () => {
        const req = {
            body: {
                query: 123,
            },
            path: '/assistant/prompt/improve',
        } as Partial<Request> as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: WORKSPACE_ID,
            name: 'Workspace Test',
            role: 'owner',
        });

        await expect(improvePromptController(req, res)).rejects.toThrow();

        expect(mockedImprovePromptService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    it('lanza error de validación cuando query supera los 2000 caracteres', async () => {
        const req = {
            body: {
                query: 'a'.repeat(2001),
            },
            path: '/assistant/prompt/improve',
        } as Partial<Request> as Request;

        const res = createMockResponse();

        mockedGetAuthenticatedUser.mockResolvedValue({
            id: USER_ID,
        });

        mockedGetWorkspaceAccess.mockResolvedValue({
            id: WORKSPACE_ID,
            name: 'Workspace Test',
            role: 'owner',
        });

        await expect(improvePromptController(req, res)).rejects.toThrow();

        expect(mockedImprovePromptService).not.toHaveBeenCalled();
        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});