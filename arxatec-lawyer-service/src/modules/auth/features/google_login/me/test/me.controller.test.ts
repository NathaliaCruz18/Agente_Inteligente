import type { Request, Response } from 'express';

import { meController } from '../presentation/me.controller';
import { meService } from '../presentation/me.service';
import { buildHttpResponse } from '../../../../../../utils';
import { HttpStatusCodes } from '../../../../../../constants';
import { USER_STATUS } from '../../../../../../types';

jest.mock('../presentation/me.service', () => ({
    meService: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    buildHttpResponse: jest.fn(),
}));

const mockedMeService = meService as jest.MockedFunction<typeof meService>;
const mockedBuildHttpResponse = buildHttpResponse as jest.MockedFunction<typeof buildHttpResponse>;

type AuthenticatedRequest = Request & {
    user: { id: string };
    cookies: { auth_token: string };
};

type MeResult = Awaited<ReturnType<typeof meService>>;
type BuiltResponse = ReturnType<typeof buildHttpResponse<{ user: MeResult; token: string }>>;

function createMockResponse(): Response {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

function createMockRequest(): AuthenticatedRequest {
    return {
        user: { id: 'user-1' },
        cookies: { auth_token: 'jwt-token' },
        path: '/auth/google/me',
    } as unknown as AuthenticatedRequest;
}

describe('meController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna 200 con el perfil del usuario y el token', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        const user: NonNullable<MeResult> = {
            id: 'user-1',
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            phone: null,
            profile_image: null,
            birth_date: null,
            gender: null,
            status: USER_STATUS.ACTIVE,
            creation_timestamp: new Date('2026-01-01T00:00:00.000Z'),
            onboarding_completed: true,
        };

        const httpResponse: BuiltResponse = {
            status: HttpStatusCodes.OK.code,
            message: HttpStatusCodes.OK.message,
            description: 'Perfil obtenido correctamente',
            path: '/auth/google/me',
            timestamp: '2026-01-01T00:00:00.000Z',
            data: {
                user,
                token: 'jwt-token',
            },
        };

        mockedMeService.mockResolvedValue(user);
        mockedBuildHttpResponse.mockReturnValue(httpResponse);

        const result = await meController(req, res);

        expect(mockedMeService).toHaveBeenCalledWith('user-1');
        expect(mockedBuildHttpResponse).toHaveBeenCalledWith(
            HttpStatusCodes.OK.code,
            'Perfil obtenido correctamente',
            '/auth/google/me',
            {
                user,
                token: 'jwt-token',
            },
        );

        expect(res.status).toHaveBeenCalledWith(HttpStatusCodes.OK.code);
        expect(res.json).toHaveBeenCalledWith(httpResponse);
        expect(result).toBe(res);
    });

    it('propaga error cuando meService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();

        mockedMeService.mockRejectedValue(new Error('fail'));

        await expect(meController(req, res)).rejects.toThrow('fail');

        expect(mockedBuildHttpResponse).not.toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});